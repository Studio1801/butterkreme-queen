/* Makes a video small enough for the website before it is uploaded, in the dashboard's own browser: tall, no sound, 30 seconds at most, and in
   a format every phone plays. The dashboard loads the built file (assets/shrink.js) the first time someone adds a video.
   To build it again: npm i mediabunny esbuild, then
   npx esbuild tools/shrink.mjs --bundle --minify --format=iife --target=safari16 --legal-comments=eof --outfile=assets/shrink.js
   Mediabunny is by Vanilagy, used under the Mozilla Public License 2.0: https://github.com/Vanilagy/mediabunny */
import { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, MP4, QTFF, WEBM, MATROSKA, canEncodeVideo } from 'mediabunny';

const LONG = 30, ROOM = 3.4e6;
window.BKQShrink = async (file, tell = () => {}) => {
  let input;
  const open = () => { input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA] }); return input; };
  const track = await open().getPrimaryVideoTrack();
  if (!track) throw new Error('no video');
  const full = await input.computeDuration(), secs = Math.min(LONG, Math.max(.5, full));
  let rate = Math.min(2.2e6, ROOM * 8 / secs);
  for (let i = 0; i < 3; i++) {
    const [width, height] = rate > 1.4e6 ? [720, 1280] : [540, 960];
    if (!(await canEncodeVideo('avc', { width, height, bitrate: Math.round(rate) }))) throw new Error('no encoder');
    const target = new BufferTarget(), output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
    const c = await Conversion.init({ input: i ? open() : input, output, trim: { start: 0, end: secs }, audio: { discard: true }, showWarnings: false,
      video: { width, height, fit: 'cover', codec: 'avc', bitrate: Math.round(rate), frameRate: 30, forceTranscode: true } });
    if (!c.isValid) throw new Error('can’t convert');
    c.onProgress = p => tell(Math.min(.99, p));
    await c.execute();
    if (target.buffer.byteLength < 4e6) return { blob: new Blob([target.buffer], { type: 'video/mp4' }), cut: full > LONG + .5 };
    rate *= .62;
  }
  throw new Error('too big');
};
