import { run } from './run.js';

process.exitCode = run(process.env, (line) => console.log(line));
