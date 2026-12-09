import buffer from 'buffer';

// Node.js 25+ removed `buffer.SlowBuffer`, which `buffer-equal-constant-time`
// (via `genkit` -> `jwa`) reads at module load time.
const bufferExports = buffer as unknown as {
  Buffer: typeof Buffer;
  SlowBuffer?: typeof Buffer;
};

if (!bufferExports.SlowBuffer) {
  bufferExports.SlowBuffer = bufferExports.Buffer;
}
