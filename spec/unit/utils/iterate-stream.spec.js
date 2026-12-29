const {Readable} = require('stream');

const iterateStream = verquire('utils/iterate-stream');

describe('iterateStream', () => {
  it('yields every chunk of a stream', async () => {
    const stream = Readable.from(['a', 'b', 'c']);
    const chunks = [];
    for await (const chunk of iterateStream(stream)) {
      chunks.push(chunk);
    }
    expect(chunks).to.deep.equal(['a', 'b', 'c']);
  });

  it('keeps reading when end is emitted before the stream has ended', async () => {
    const stream = new Readable({objectMode: true, read() {}});
    stream.push('a');
    setTimeout(() => {
      stream.emit('end');
      setTimeout(() => {
        stream.push('b');
        stream.push(null);
      }, 10);
    }, 10);

    const chunks = [];
    for await (const chunk of iterateStream(stream)) {
      chunks.push(chunk);
    }
    expect(chunks).to.deep.equal(['a', 'b']);
  });
});
