import type { ExecuteEvm, Expect, Equal } from '../src/index';

// 24 PUSH1/POP pairs followed by PUSH1 0x42 and RETURN.
type EightPairs = '600150600150600150600150600150600150600150600150';
type Program = `0x${EightPairs}${EightPairs}${EightPairs}6042F3`;
type Exact = ExecuteEvm<Program, 123>;
type Short = ExecuteEvm<Program, 122>;
type CheckResult = Expect<Equal<Exact['returnData'], '0x42'>>;
type CheckGas = Expect<Equal<Exact['gasUsed'], 123>>;
type CheckFailure = Expect<Equal<Short['reason'], 'out_of_gas'>>;
type CheckUncharged = Expect<Equal<Short['gasUsed'], 120>>;
type CheckStack = Expect<Equal<Short['stack'], []>>;

// A different instruction mix with the default gas limit.
type Compare = '60016001141550';
type Four = `${Compare}${Compare}${Compare}${Compare}`;
type Logic = ExecuteEvm<`0x${Four}${Four}${Four}600260031415F3`>;
type CheckTruth = Expect<Equal<Logic['returnData'], '0x01'>>;
type CheckCost = Expect<Equal<Logic['gasUsed'], 180>>;
