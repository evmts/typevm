# TypeVM

A TypeScript type-level EVM (Ethereum Virtual Machine) interpreter. Execute EVM bytecode entirely at compile time using TypeScript's type system!

## Features

- ✅ Type-level bytecode parsing and execution
- ✅ Stack operations (PUSH, POP, DUP, SWAP)
- ✅ Arithmetic and logic (ADD, MUL, DIV, MOD, SUB, EQ, ISZERO, LT, GT, SLT, SGT)
- ✅ Bitwise operations (AND, OR, XOR, NOT, BYTE, SHL, SHR, SAR, SIGNEXTEND)
- ✅ Cryptographic operations (SHA3/KECCAK256 via [cryptoscript](https://github.com/kyscott18/cryptoscript))
- ✅ Control flow opcodes (STOP, RETURN, REVERT, INVALID, JUMPDEST)
- ✅ Memory, Storage, and Context infrastructure
- ✅ Compile-time error detection (stack underflow, invalid opcodes, etc.)
- ✅ Step limit protection (256 steps max)
- ✅ Gas metering with configurable limit

## Run the examples

This is a private npm package. Use a local checkout with Git and npm.

```sh
git clone https://github.com/evmts/typevm.git
cd typevm
npm ci --ignore-scripts
npm run typecheck
```

A successful check exits with no TypeScript diagnostics. If the Git dependency
cannot be fetched, check your GitHub access and the Git transport configured
for this checkout.

Create `src/example.ts` with the following code. Hover over each result in
your editor to inspect the inferred type, then run `npm run typecheck` again.
The [type tests](src/type-tests-const.ts) show how to assert the results.

```typescript
import type { ExecuteEvm } from './index';

// Execute: PUSH1 0x42, RETURN
// This pushes 0x42 onto the stack and returns it
type Result1 = ExecuteEvm<'0x6042F3'>;
// Result1 = {
//   status: 'ok';
//   stack: ['0x42'];
//   returnData: '0x42';
// }

// Execute: PUSH1 0x01, PUSH1 0x01, EQ, RETURN
// Pushes 1 twice, compares for equality, returns result
type Result2 = ExecuteEvm<'0x6001600114F3'>;
// Result2 = {
//   status: 'ok';
//   stack: ['0x01'];
//   returnData: '0x01';  // true (1 == 1)
// }

// Execute: PUSH1 0x01, PUSH1 0x02, SWAP1, POP, RETURN
// Demonstrates stack manipulation
type Result3 = ExecuteEvm<'0x600160029050F3'>;
// Result3 = {
//   status: 'ok';
//   returnData: '0x02';
// }

// Stack underflow error
type Result4 = ExecuteEvm<'0x50F3'>;  // POP on empty stack, then RETURN
// Result4 = {
//   status: 'error';
//   reason: 'stack_underflow';
//   stack: [];
// }

// ISZERO example
type Result5 = ExecuteEvm<'0x600015F3'>;  // PUSH1 0x00, ISZERO, RETURN
// Result5 = {
//   status: 'ok';
//   returnData: '0x01';  // true (0 is zero)
// }

// SHA3/KECCAK256 example - hash of empty input
type Result6 = ExecuteEvm<'0x6000600020F3'>;  // PUSH1 0x00, PUSH1 0x00, SHA3, RETURN
// Result6 = {
//   status: 'ok';
//   returnData: '0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470';
//   // This is keccak256("") - the hash of empty input
// }
```

## Bytecode and arithmetic

`ExecuteEvm` accepts pairs of hexadecimal digits in either case, with an
optional leading `0x` or `0X`. An odd digit count, a second prefix or a
non-hexadecimal digit now produces `invalid_bytecode` before any gas is
charged. The low-level `HexToBytes` helper yields `never` for those inputs.
A valid PUSH instruction missing operand bytes still produces
`bytecode_truncated`. RETURN gives the top stack value or `null` on an empty
stack.

For DIV and MOD, push the divisor first and the dividend last. Both opcodes
return `0x00` for a zero divisor. MUL wraps its product to 256 bits.
These operations now process at most 64 hexadecimal digits per word, so
quotients and multipliers above 256 no longer produce partial results.
The 256-step execution limit still applies to the program.

```typescript
type Product = ExecuteEvm<'0x6003600402F3', 9>['returnData']; // '0xC'
type TooLittleGas = ExecuteEvm<'0x6003600402F3', 8>['reason']; // 'out_of_gas'
type Quotient = ExecuteEvm<'0x600161010104F3'>['returnData']; // '0x101'
type Remainder = ExecuteEvm<'0x6003600A06F3'>['returnData']; // '0x1'
```

## Benchmark type checking

After `npm ci --ignore-scripts`, run `npm run bench` from the repository root.
It launches the locked TypeScript compiler on [two bytecode workloads](bench/cases.ts).
The types assert return values and gas costs, including exact and insufficient
limits. A diagnostic fails the run. No bytecode executes at runtime.

After one warmup, five fresh compiler processes report type instantiations,
compiler memory and check time in seconds. The JSON includes the median and
range. Check time excludes process startup, parsing and binding. Compare on the
same machine with the same lockfile and compiler. The imported types also
include the interpreter's inline assertions.

## Opcode Checklist

Comprehensive list of EVM opcodes with implementation status for TypeVM. Checked items are implemented at the type level today.

### Stop & Arithmetic (0x00–0x1F)
- [x] `0x00` STOP
- [x] `0x01` ADD
- [x] `0x02` MUL
- [x] `0x03` SUB
- [x] `0x04` DIV
- [ ] `0x05` SDIV
- [x] `0x06` MOD
- [ ] `0x07` SMOD
- [ ] `0x08` ADDMOD
- [ ] `0x09` MULMOD
- [ ] `0x0A` EXP
- [x] `0x0B` SIGNEXTEND
- [x] `0x10` LT
- [x] `0x11` GT
- [x] `0x12` SLT
- [x] `0x13` SGT
- [x] `0x14` EQ
- [x] `0x15` ISZERO
- [x] `0x16` AND
- [x] `0x17` OR
- [x] `0x18` XOR
- [x] `0x19` NOT
- [x] `0x1A` BYTE
- [x] `0x1B` SHL
- [x] `0x1C` SHR
- [x] `0x1D` SAR

### SHA3 (0x20)
- [x] `0x20` KECCAK256 (SHA3)

### Environment and Code (0x30–0x3F)
- [x] `0x30` ADDRESS (returns 0x00: no contract context stub)
- [ ] `0x31` BALANCE
- [x] `0x32` ORIGIN (returns 0: stub)
- [x] `0x33` CALLER (returns 0: stub)
- [x] `0x34` CALLVALUE (returns 0: stub)
- [ ] `0x35` CALLDATALOAD
- [ ] `0x36` CALLDATASIZE
- [ ] `0x37` CALLDATACOPY
- [x] `0x38` CODESIZE (returns 0: stub)
- [ ] `0x39` CODECOPY
- [x] `0x3A` GASPRICE (returns 0: stub)
- [ ] `0x3B` EXTCODESIZE
- [ ] `0x3C` EXTCODECOPY
- [x] `0x3D` RETURNDATASIZE (returns 0: no external call context)
- [x] `0x3E` RETURNDATACOPY (memory ignored)
- [ ] `0x3F` EXTCODEHASH

### Block Information (0x40–0x49)
- [ ] `0x40` BLOCKHASH
- [ ] `0x41` COINBASE
- [x] `0x42` TIMESTAMP (returns 0: stub)
- [x] `0x43` NUMBER (returns 0: stub)
- [ ] `0x44` PREVRANDAO (formerly DIFFICULTY)
- [ ] `0x45` GASLIMIT
- [x] `0x46` CHAINID (returns 0: stub)
- [x] `0x47` SELFBALANCE (returns 0: stub)
- [x] `0x48` BASEFEE (returns 0: stub)
- [x] `0x49` BLOBBASEFEE (returns 0: stub)

### Memory, Storage, and Flow (0x50–0x5F)
- [x] `0x50` POP
- [ ] `0x51` MLOAD
- [ ] `0x52` MSTORE
- [ ] `0x53` MSTORE8
- [ ] `0x54` SLOAD
- [ ] `0x55` SSTORE
- [ ] `0x56` JUMP
- [ ] `0x57` JUMPI
- [x] `0x58` PC (returns 0: PC stub for now)
- [x] `0x59` MSIZE
- [x] `0x5A` GAS (returns 0: no gas-left calculation)
- [x] `0x5B` JUMPDEST
- [ ] `0x5C` TLOAD
- [ ] `0x5D` TSTORE
- [ ] `0x5E` MCOPY
- [x] `0x5F` PUSH0

### Push Operations (0x60–0x7F)
- [x] `0x60–0x7F` PUSH1–PUSH32

### Duplication Operations (0x80–0x8F)
- [x] `0x80–0x8F` DUP1–DUP16

### Exchange Operations (0x90–0x9F)
- [x] `0x90–0x9F` SWAP1–SWAP16

### Logging (0xA0–0xA4)
- [x] `0xA0` LOG0 (memory ignored)
- [x] `0xA1` LOG1 (memory ignored)
- [x] `0xA2` LOG2 (memory ignored)
- [x] `0xA3` LOG3 (memory ignored)
- [x] `0xA4` LOG4 (memory ignored)

### System (0xF0–0xFF)
- [ ] `0xF0` CREATE
- [ ] `0xF1` CALL
- [ ] `0xF2` CALLCODE
- [x] `0xF3` RETURN
- [ ] `0xF4` DELEGATECALL
- [ ] `0xF5` CREATE2
- [ ] `0xFA` STATICCALL
- [x] `0xFD` REVERT
- [x] `0xFE` INVALID
- [ ] `0xFF` SELFDESTRUCT

Notes:
- Checklist reflects commonly recognized opcodes up through recent forks (e.g., PUSH0, TLOAD/TSTORE, MCOPY, BLOBBASEFEE). Some opcodes are context-dependent at runtime and are intentionally not implemented in this compile-time interpreter.
- Unknown opcodes result in a type-level `unknown_opcode` error; unsupported stack effects produce `stack_underflow`.

## Gas Metering

- Every executed opcode consumes gas per a simple schedule for currently supported instructions:
  - Arithmetic/Logic: 3 gas (ADD, MUL, SUB, DIV, MOD, EQ, ISZERO, LT, GT, SLT, SGT, AND, OR, XOR, NOT, SIGNEXTEND, BYTE, SHL, SHR, SAR)
  - SHA3/KECCAK256: 30 gas
  - Stack ops: POP (2 gas), PUSH0 (2 gas), PUSH1-32/DUP/SWAP (3 gas)
  - Control flow: JUMPDEST (1 gas), STOP/RETURN/REVERT/INVALID (0 gas)
  - Context stubs: 3 gas (ADDRESS, ORIGIN, CALLER, etc.)
- Default gas limit is `1000`. Provide a custom limit via the second generic parameter: `ExecuteEvm<'0x6001F3', 64>`.
- Results expose `gasUsed` and `gasLimit` fields for introspection.

## Limitations

- Maximum 256 execution steps (prevents infinite type recursion)
- SHA3/KECCAK256 supports up to 256-bit inputs (cryptoscript library constraint)
- Memory operations are basic (no dynamic expansion modeling)
- No storage persistence or external calls
- TypeScript's type recursion limits apply
- Compile times increase with bytecode complexity

## Use Cases

- The memes
- Educational: Learn EVM opcodes and type-level programming
- Research: Explore capabilities of TypeScript's type system
- Art: Create compile-time smart contract verification tools
- Experimentation: Test EVM bytecode behavior at type-level

## License

MIT

## Contributing

Contributions welcome! This is an experimental project exploring the limits of TypeScript's type system.
