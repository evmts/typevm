import type { Expect, Equal, DivHex, ModHex, MulHex } from './type-utils';
import type { Exec, ExecuteEvm, HexToBytes } from './index';

// PUSH + RETURN
export const BC1 = '0x6001F3' as const; // PUSH1 01; RETURN
export type R1 = ExecuteEvm<typeof BC1>; 
export type T_const_1_status = Expect<Equal<R1['status'], 'ok'>>;
export type T_const_1_ret = Expect<Equal<R1['returnData'], '0x01'>>;

// A successful empty RETURN has a usable value even after a POP.
type EmptyReturn = Expect<Equal<ExecuteEvm<'0xF3'>['returnData'], null>>;
type ReturnAfterPop = Expect<Equal<ExecuteEvm<'0x5F50F3'>['returnData'], null>>;
type NonemptyReturn = Expect<Equal<ExecuteEvm<'0x5FF3'>['returnData'], '0x00'>>;

type InvalidBytes = Expect<Equal<HexToBytes<'0x60GGF3'>, never>>;
type InputBytes = Expect<Equal<HexToBytes<'0X60aBf3'>, ['60', 'AB', 'F3']>>;
type OddHex = Expect<Equal<ExecuteEvm<'0x6001F'>['reason'], 'invalid_bytecode'>>;
type InvalidPushData = Expect<Equal<ExecuteEvm<'0x60GGF3'>['reason'], 'invalid_bytecode'>>;
type EmbeddedPrefix = Expect<Equal<ExecuteEvm<'0x60010xF3'>['reason'], 'invalid_bytecode'>>;
type DoublePrefix = Expect<Equal<ExecuteEvm<'0X0x6001F3'>['reason'], 'invalid_bytecode'>>;
type InvalidAfterStop = Expect<Equal<ExecuteEvm<'0x00GG'>['reason'], 'invalid_bytecode'>>;
type NoParseGas = Expect<Equal<ExecuteEvm<'0x6001F'>['gasUsed'], 0>>;
type NoParseStack = Expect<Equal<ExecuteEvm<'0x6001F'>['stack'], []>>;
type MixedCase = Expect<Equal<ExecuteEvm<'0X60aBf3'>['returnData'], '0xAB'>>;
type NoPrefix = Expect<Equal<ExecuteEvm<'60abF3'>['returnData'], '0xAB'>>;

// PUSH, PUSH, SWAP1, RETURN -> top becomes first pushed
export const BC2 = '0x6001600290F3' as const;
export type R2 = ExecuteEvm<typeof BC2>;
export type T_const_2_ret = Expect<Equal<R2['returnData'], '0x01'>>;

// DUP1 returns the duplicated value
export const BC3 = '0x60AA80F3' as const; // PUSH1 AA; DUP1; RETURN
export type R3 = ExecuteEvm<typeof BC3>;
export type T_const_3_ret = Expect<Equal<R3['returnData'], '0xAA'>>;

// POP underflow -> error
export const BC4 = '0x50F3' as const; // POP; RETURN
export type R4 = ExecuteEvm<typeof BC4>;
export type T_const_4_status = Expect<Equal<R4['status'], 'error'>>;

// EQ: 1 == 1 -> 1; 1 == 2 -> 0
export const BC5 = '0x6001600114F3' as const;
export const BC6 = '0x6001600214F3' as const;
export type R5 = ExecuteEvm<typeof BC5>;
export type R6 = ExecuteEvm<typeof BC6>;
export type T_const_5_ret = Expect<Equal<R5['returnData'], '0x01'>>;
export type T_const_6_ret = Expect<Equal<R6['returnData'], '0x00'>>;

// Following EQ with ISZERO flips the result of the README equality example.
export type T_eq_then_iszero = Expect<Equal<ExecuteEvm<'0x600160011415F3'>['returnData'], '0x00'>>;

// SUB pops the minuend first. Compare words regardless of their encoded width.
export type T_sub_top_first = Expect<Equal<ExecuteEvm<'0x6002600503600314F3'>['returnData'], '0x01'>>;
export type T_sub_wrap = Expect<Equal<ExecuteEvm<'0x6005600203F3'>['returnData'], '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFD'>>;
export type T_sub_zero = Expect<Equal<ExecuteEvm<'0x60056005035F14F3'>['returnData'], '0x01'>>;
export type T_sub_underflow = Expect<Equal<ExecuteEvm<'0x600103'>['reason'], 'stack_underflow'>>;
export type T_eq_padded = Expect<Equal<ExecuteEvm<'0x60AB6100AB14F3'>['returnData'], '0x01'>>;
export type T_eq_distinct = Expect<Equal<ExecuteEvm<'0x60AB6101AB14F3'>['returnData'], '0x00'>>;

// ISZERO: 0 -> 1, 1 -> 0
export const BC7 = '0x600015F3' as const; // push 0; iszero; return
export const BC8 = '0x600115F3' as const; // push 1; iszero; return
export type R7 = ExecuteEvm<typeof BC7>;
export type R8 = ExecuteEvm<typeof BC8>;
export type T_const_7_ret = Expect<Equal<R7['returnData'], '0x01'>>;
export type T_const_8_ret = Expect<Equal<R8['returnData'], '0x00'>>;

// PUSH0 + RETURN
export const BC9 = '0x5FF3' as const;
export type R9 = ExecuteEvm<typeof BC9>;
export type T_const_9_ret = Expect<Equal<R9['returnData'], '0x00'>>;

// JUMPDEST no-op
export const BC10 = '0x5B6001F3' as const;
export type R10 = ExecuteEvm<typeof BC10>;
export type T_const_10_ret = Expect<Equal<R10['returnData'], '0x01'>>;

// REVERT and INVALID errors
export const BC11 = '0xFDF3' as const;
export const BC12 = '0xFEF3' as const;
export type R11 = ExecuteEvm<typeof BC11>;
export type R12 = ExecuteEvm<typeof BC12>;
export type T_const_11_status = Expect<Equal<R11['status'], 'error'>>;
export type T_const_11_reason = Expect<Equal<R11['reason'], 'revert'>>;
export type T_const_12_status = Expect<Equal<R12['status'], 'error'>>;
export type T_const_12_reason = Expect<Equal<R12['reason'], 'invalid'>>;

// Truncated PUSH (PUSH2 but only one byte provided) -> error
export const BC13 = '0x61F3' as const; // PUSH2 <missing one byte>
export type R13 = ExecuteEvm<typeof BC13>;
export type T_const_13_status = Expect<Equal<R13['status'], 'error'>>;
type TruncatedPush = Expect<Equal<R13['reason'], 'bytecode_truncated'>>;
type TruncatedGas = Expect<Equal<R13['gasUsed'], 3>>;

// LT and GT
export const BC14 = '0x6001600210F3' as const; // 1 < 2 -> 0 (false)
export const BC15 = '0x6002600110F3' as const; // 1 < 2 -> 1
export const BC16 = '0x6002600111F3' as const; // 1 > 2 -> 0
export const BC17 = '0x6001600211F3' as const; // 2 > 1 -> 1
export type R14 = ExecuteEvm<typeof BC14>;
export type R15 = ExecuteEvm<typeof BC15>;
export type R16 = ExecuteEvm<typeof BC16>;
export type R17 = ExecuteEvm<typeof BC17>;
export type T_const_14_ret = Expect<Equal<R14['returnData'], '0x00'>>;
export type T_const_15_ret = Expect<Equal<R15['returnData'], '0x01'>>;
export type T_const_16b_ret = Expect<Equal<R16['returnData'], '0x00'>>;
export type T_const_17b_ret = Expect<Equal<R17['returnData'], '0x01'>>;

// (Further opcode tests added incrementally in other files)
// Bitwise operations must return the expected word.
export const BCS1 = '0x600019F3' as const; // NOT 0
export type RS1 = ExecuteEvm<typeof BCS1>;
export type T_sanity_1 = Expect<Equal<RS1['status'], 'ok'>>;
export type T_sanity_1_ret = Expect<Equal<RS1['returnData'], '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF'>>;

export const BCS2 = '0x60F0600F16F3' as const; // AND
export type RS2 = ExecuteEvm<typeof BCS2>;
export type T_sanity_2 = Expect<Equal<RS2['status'], 'ok'>>;
export type T_sanity_2_ret = Expect<Equal<RS2['returnData'], '0x0'>>;

export const BCS3 = '0x60F0600F17F3' as const; // OR
export type RS3 = ExecuteEvm<typeof BCS3>;
export type T_sanity_3 = Expect<Equal<RS3['status'], 'ok'>>;
export type T_sanity_3_ret = Expect<Equal<RS3['returnData'], '0xFF'>>;

export const BCS4 = '0x60F0600F18F3' as const; // XOR
export type RS4 = ExecuteEvm<typeof BCS4>;
export type T_sanity_4 = Expect<Equal<RS4['status'], 'ok'>>;
export type T_sanity_4_ret = Expect<Equal<RS4['returnData'], '0xFF'>>;

export const BCS5 = '0x7F00112233445566778899AABBCCDDEEFF00112233445566778899AABBCCDDEEFF60011AF3' as const; // BYTE 1
export type RS5 = ExecuteEvm<typeof BCS5>;
export type T_sanity_5 = Expect<Equal<RS5['status'], 'ok'>>;
export type T_sanity_5_ret = Expect<Equal<RS5['returnData'], '0x11'>>;

// SIGNEXTEND basic cases
export const BCS6 = '0x608060000BF3' as const; // signextend(0, 0x80) -> ...FF80
export type RS6 = ExecuteEvm<typeof BCS6>;
export type T_sanity_6 = Expect<Equal<RS6['status'], 'ok'>>;
export type T_sanity_6_ret = Expect<Equal<RS6['returnData'], '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF80'>>;

// Overlapping operands distinguish OR from XOR. BYTE counts from the high end.
export type T_and_overlap = Expect<Equal<ExecuteEvm<'0x60F060AA16F3'>['returnData'], '0xA0'>>;
export type T_or_overlap = Expect<Equal<ExecuteEvm<'0x60F060AA17F3'>['returnData'], '0xFA'>>;
export type T_xor_overlap = Expect<Equal<ExecuteEvm<'0x60F060AA18F3'>['returnData'], '0x5A'>>;
export type T_and_mixed = Expect<Equal<ExecuteEvm<'0x61123460F016F3'>['returnData'], '0x30'>>;
export type T_or_mixed = Expect<Equal<ExecuteEvm<'0x608361889817F3'>['returnData'], '0x889B'>>;
export type T_xor_mixed = Expect<Equal<ExecuteEvm<'0x618898608318F3'>['returnData'], '0x881B'>>;
export type T_add_mixed = Expect<Equal<ExecuteEvm<'0x61FFFF600101F3'>['returnData'], '0x10000'>>;
export type T_add_double_carry = Expect<Equal<ExecuteEvm<'0x60FF60FF01F3'>['returnData'], '0x1FE'>>;
export type T_byte_last = Expect<Equal<ExecuteEvm<'0x60AB601F1AF3'>['returnData'], '0xAB'>>;
export type T_byte_past_end = Expect<Equal<ExecuteEvm<'0x60AB60201AF3'>['returnData'], '0x00'>>;
export type T_byte_wide_index = Expect<Equal<ExecuteEvm<'0x60AB61011F1AF3'>['returnData'], '0x00'>>;

// SHL/SHR/SAR small checks
export const BCS7 = '0x600160041BF3' as const; // 0x01 << 4 -> 0x10
export type RS7 = ExecuteEvm<typeof BCS7>;
export type T_sanity_7 = Expect<Equal<RS7['status'], 'ok'>>;
export type T_sanity_7_ret = Expect<Equal<RS7['returnData'], '0x10'>>;

export const BCS9 = '0x60F060041CF3' as const; // 0xF0 >> 4 -> 0x0F
export type RS9 = ExecuteEvm<typeof BCS9>;
export type T_sanity_9 = Expect<Equal<RS9['status'], 'ok'>>;
export type T_sanity_9_ret = Expect<Equal<RS9['returnData'], '0xF'>>;

export const BCS10 = '0x60F060041DF3' as const; // SAR 4 of 0xF0 -> 0x0F
export type RS10 = ExecuteEvm<typeof BCS10>;
export type T_sanity_10 = Expect<Equal<RS10['status'], 'ok'>>;
export type T_sanity_10_ret = Expect<Equal<RS10['returnData'], '0xF'>>;

// Shift counts are full words. At 256 bits only a negative SAR keeps ones.
type MaxWord = 'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF';
export type T_shl_carry = Expect<Equal<ExecuteEvm<'0x600F60011BF3'>['returnData'], '0x1E'>>;
export type T_shr_carry = Expect<Equal<ExecuteEvm<'0x60F060031CF3'>['returnData'], '0x1E'>>;
export type T_shl_overflow = Expect<Equal<ExecuteEvm<'0x600260FF1BF3'>['returnData'], '0x0'>>;
export type T_shl_256 = Expect<Equal<ExecuteEvm<'0x60016101001BF3'>['returnData'], '0x0'>>;
export type T_shr_256 = Expect<Equal<ExecuteEvm<'0x60FF6101001CF3'>['returnData'], '0x0'>>;
export type T_sar_256 = Expect<Equal<ExecuteEvm<`0x7F${MaxWord}6101001DF3`>['returnData'], `0x${MaxWord}`>>;

// PC (0x58) stub: returns 0x00
export const BCS11 = '0x58F3' as const; // PC; RETURN
export type RS11 = ExecuteEvm<typeof BCS11>;
export type T_sanity_11_status = Expect<Equal<RS11['status'], 'ok'>>;
export type T_sanity_11_ret = Expect<Equal<RS11['returnData'], '0x00'>>;

// RETURNDATASIZE (0x3D) - returns 0 (no external call context)
export const BC_RETURNDATASIZE_1 = '0x3DF3' as const; // RETURNDATASIZE; RETURN
export type R_RETURNDATASIZE_1 = ExecuteEvm<typeof BC_RETURNDATASIZE_1>;
export type T_returndatasize_1_status = Expect<Equal<R_RETURNDATASIZE_1['status'], 'ok'>>;
export type T_returndatasize_1_ret = Expect<Equal<R_RETURNDATASIZE_1['returnData'], '0x00'>>;

// RETURNDATASIZE basic return test
export const BC_RETURNDATASIZE_2 = '0x3D3DF3' as const; // RETURNDATASIZE; RETURNDATASIZE; RETURN
export type R_RETURNDATASIZE_2 = ExecuteEvm<typeof BC_RETURNDATASIZE_2>;
export type T_returndatasize_2_status = Expect<Equal<R_RETURNDATASIZE_2['status'], 'ok'>>;
export type T_returndatasize_2_ret = Expect<Equal<R_RETURNDATASIZE_2['returnData'], '0x00'>>;

// RETURNDATACOPY (0x3E) - pops 3 items (destOffset, offset, size), continues execution (no-op)
// Sanity: status 'ok' when stack has 3+ items
export const BC_RETURNDATACOPY_1 = '0x600160026003600460053EF3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 05; RETURNDATACOPY; RETURN
export type R_RETURNDATACOPY_1 = ExecuteEvm<typeof BC_RETURNDATACOPY_1>;
export type T_returndatacopy_1_status = Expect<Equal<R_RETURNDATACOPY_1['status'], 'ok'>>;
export type T_returndatacopy_1_ret = Expect<Equal<R_RETURNDATACOPY_1['returnData'], '0x02'>>;

// Error: status 'error' reason 'stack_underflow' with <3 items
export const BC_RETURNDATACOPY_2 = '0x600160023EF3' as const; // PUSH1 01; PUSH1 02; RETURNDATACOPY; RETURN (only 2 items)
export type R_RETURNDATACOPY_2 = ExecuteEvm<typeof BC_RETURNDATACOPY_2>;
export type T_returndatacopy_2_status = Expect<Equal<R_RETURNDATACOPY_2['status'], 'error'>>;
export type T_returndatacopy_2_reason = Expect<Equal<R_RETURNDATACOPY_2['reason'], 'stack_underflow'>>;

// LOG2 (0xA2) - pops 4 items (offset, size, topic1, topic2), continues execution
// Sanity: status 'ok' when stack has 4+ items
export const BC_LOG2_1 = '0x60016002600360046001A2F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 01; LOG2; RETURN
export type R_LOG2_1 = ExecuteEvm<typeof BC_LOG2_1>;
export type T_log2_1_status = Expect<Equal<R_LOG2_1['status'], 'ok'>>;
export type T_log2_1_ret = Expect<Equal<R_LOG2_1['returnData'], '0x01'>>;

// Error: status 'error' reason 'stack_underflow' with <4 items
export const BC_LOG2_2 = '0x600160026003A2F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; LOG2; RETURN (only 3 items)
export type R_LOG2_2 = ExecuteEvm<typeof BC_LOG2_2>;
export type T_log2_2_status = Expect<Equal<R_LOG2_2['status'], 'error'>>;
export type T_log2_2_reason = Expect<Equal<R_LOG2_2['reason'], 'stack_underflow'>>;

// LOG3 (0xA3) - pops 5 items (offset, size, topic1, topic2, topic3), continues execution
// Sanity: status 'ok' when stack has 5+ items
export const BC_LOG3_1 = '0x600160026003600460056009600AA3F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 05; PUSH1 09; PUSH1 0A; LOG3; RETURN
export type R_LOG3_1 = ExecuteEvm<typeof BC_LOG3_1>;
export type T_log3_1_status = Expect<Equal<R_LOG3_1['status'], 'ok'>>;
export type T_log3_1_ret = Expect<Equal<R_LOG3_1['returnData'], '0x02'>>;

// Error: status 'error' reason 'stack_underflow' with <5 items
export const BC_LOG3_2 = '0x6001600260036004A3F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; LOG3; RETURN (only 4 items, need 5)
export type R_LOG3_2 = ExecuteEvm<typeof BC_LOG3_2>;
export type T_log3_2_status = Expect<Equal<R_LOG3_2['status'], 'error'>>;
export type T_log3_2_reason = Expect<Equal<R_LOG3_2['reason'], 'stack_underflow'>>;

// LOG4 (0xA4) - pops 6 items (offset, size, topic1, topic2, topic3, topic4), continues execution
// Sanity: status 'ok' when stack has 6+ items
export const BC_LOG4_1 = '0x60016002600360046005600660076008A4F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 05; PUSH1 06; PUSH1 07; PUSH1 08; LOG4; RETURN
export type R_LOG4_1 = ExecuteEvm<typeof BC_LOG4_1>;
export type T_log4_1_status = Expect<Equal<R_LOG4_1['status'], 'ok'>>;
export type T_log4_1_ret = Expect<Equal<R_LOG4_1['returnData'], '0x02'>>;

// Error: status 'error' reason 'stack_underflow' with <6 items
export const BC_LOG4_2 = '0x60016002600360046005A4F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 05; LOG4; RETURN (only 5 items)
export type R_LOG4_2 = ExecuteEvm<typeof BC_LOG4_2>;
export type T_log4_2_status = Expect<Equal<R_LOG4_2['status'], 'error'>>;
export type T_log4_2_reason = Expect<Equal<R_LOG4_2['reason'], 'stack_underflow'>>;

// LOG0 (0xA0) - pops 2 items (offset, size), continues execution
// Sanity: status 'ok' when stack has 2+ items
export const BC_LOG0_1 = '0x600160026003A0F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; LOG0; RETURN
export type R_LOG0_1 = ExecuteEvm<typeof BC_LOG0_1>;
export type T_log0_1_status = Expect<Equal<R_LOG0_1['status'], 'ok'>>;
export type T_log0_1_ret = Expect<Equal<R_LOG0_1['returnData'], '0x01'>>;

// Error: status 'error' reason 'stack_underflow' with <2 items
export const BC_LOG0_2 = '0x6001A0F3' as const; // PUSH1 01; LOG0; RETURN (only 1 item)
export type R_LOG0_2 = ExecuteEvm<typeof BC_LOG0_2>;
export type T_log0_2_status = Expect<Equal<R_LOG0_2['status'], 'error'>>;
export type T_log0_2_reason = Expect<Equal<R_LOG0_2['reason'], 'stack_underflow'>>;

// LOG1 (0xA1) - pops 3 items (offset, size, topic), continues execution
// Sanity: status 'ok' when stack has 3+ items
export const BC_LOG1_1 = '0x600160026003600460056001A1F3' as const; // PUSH1 01; PUSH1 02; PUSH1 03; PUSH1 04; PUSH1 05; PUSH1 01; LOG1; RETURN
export type R_LOG1_1 = ExecuteEvm<typeof BC_LOG1_1>;
export type T_log1_1_status = Expect<Equal<R_LOG1_1['status'], 'ok'>>;
export type T_log1_1_ret = Expect<Equal<R_LOG1_1['returnData'], '0x03'>>;

// Error: status 'error' reason 'stack_underflow' with <3 items
export const BC_LOG1_2 = '0x60016002A1F3' as const; // PUSH1 01; PUSH1 02; LOG1; RETURN (only 2 items)
export type R_LOG1_2 = ExecuteEvm<typeof BC_LOG1_2>;
export type T_log1_2_status = Expect<Equal<R_LOG1_2['status'], 'error'>>;
export type T_log1_2_reason = Expect<Equal<R_LOG1_2['reason'], 'stack_underflow'>>;

// CHAINID (0x46) - returns 0 (no chain context stub)
export const BC_CHAINID_1 = '0x46F3' as const; // CHAINID; RETURN
export type R_CHAINID_1 = ExecuteEvm<typeof BC_CHAINID_1>;
export type T_chainid_1_status = Expect<Equal<R_CHAINID_1['status'], 'ok'>>;
export type T_chainid_1_ret = Expect<Equal<R_CHAINID_1['returnData'], '0x00'>>;

// NUMBER (0x43) - returns 0 (no block context stub)
export const BC_NUMBER_1 = '0x43F3' as const; // NUMBER; RETURN
export type R_NUMBER_1 = ExecuteEvm<typeof BC_NUMBER_1>;
export type T_number_1_status = Expect<Equal<R_NUMBER_1['status'], 'ok'>>;
export type T_number_1_ret = Expect<Equal<R_NUMBER_1['returnData'], '0x00'>>;

// CODESIZE (0x38) - returns 0 (no code model stub)
export const BC_CODESIZE_1 = '0x38F3' as const; // CODESIZE; RETURN
export type R_CODESIZE_1 = ExecuteEvm<typeof BC_CODESIZE_1>;
export type T_codesize_1_status = Expect<Equal<R_CODESIZE_1['status'], 'ok'>>;
export type T_codesize_1_ret = Expect<Equal<R_CODESIZE_1['returnData'], '0x00'>>;

// GASPRICE (0x3A) - returns 0 (no gas price model stub)
export const BC_GASPRICE_1 = '0x3AF3' as const; // GASPRICE; RETURN
export type R_GASPRICE_1 = ExecuteEvm<typeof BC_GASPRICE_1>;
export type T_gasprice_1_status = Expect<Equal<R_GASPRICE_1['status'], 'ok'>>;
export type T_gasprice_1_ret = Expect<Equal<R_GASPRICE_1['returnData'], '0x00'>>;

// BLOBBASEFEE (0x49) - returns 0 (no blob fee model stub)
export const BC_BLOBBASEFEE_1 = '0x49F3' as const; // BLOBBASEFEE; RETURN
export type R_BLOBBASEFEE_1 = ExecuteEvm<typeof BC_BLOBBASEFEE_1>;
export type T_blobbasefee_1_status = Expect<Equal<R_BLOBBASEFEE_1['status'], 'ok'>>;
export type T_blobbasefee_1_ret = Expect<Equal<R_BLOBBASEFEE_1['returnData'], '0x00'>>;

// GAS (0x5A) - returns 0 (no gas-left calculation stub)
export const BC_GAS_1 = '0x5AF3' as const; // GAS; RETURN
export type R_GAS_1 = ExecuteEvm<typeof BC_GAS_1>;
export type T_gas_1_status = Expect<Equal<R_GAS_1['status'], 'ok'>>;
export type T_gas_1_ret = Expect<Equal<R_GAS_1['returnData'], '0x00'>>;

// TIMESTAMP (0x42) - returns 0 (no block context stub)
export const BC_TIMESTAMP_1 = '0x42F3' as const; // TIMESTAMP; RETURN
export type R_TIMESTAMP_1 = ExecuteEvm<typeof BC_TIMESTAMP_1>;
export type T_timestamp_1_status = Expect<Equal<R_TIMESTAMP_1['status'], 'ok'>>;
export type T_timestamp_1_ret = Expect<Equal<R_TIMESTAMP_1['returnData'], '0x00'>>;

// BASEFEE (0x48) - returns 0 (no fee model stub)
export const BC_BASEFEE_1 = '0x48F3' as const; // BASEFEE; RETURN
export type R_BASEFEE_1 = ExecuteEvm<typeof BC_BASEFEE_1>;
export type T_basefee_1_status = Expect<Equal<R_BASEFEE_1['status'], 'ok'>>;
export type T_basefee_1_ret = Expect<Equal<R_BASEFEE_1['returnData'], '0x00'>>;

// SELFBALANCE (0x47) - returns 0 (no balance model stub)
export const BC_SELFBALANCE_1 = '0x47F3' as const; // SELFBALANCE; RETURN
export type R_SELFBALANCE_1 = ExecuteEvm<typeof BC_SELFBALANCE_1>;
export type T_selfbalance_1_status = Expect<Equal<R_SELFBALANCE_1['status'], 'ok'>>;
export type T_selfbalance_1_ret = Expect<Equal<R_SELFBALANCE_1['returnData'], '0x00'>>;

// ORIGIN (0x32) - returns 0 (no transaction context stub)
export const BC_ORIGIN_1 = '0x32F3' as const; // ORIGIN; RETURN
export type R_ORIGIN_1 = ExecuteEvm<typeof BC_ORIGIN_1>;
export type T_origin_1_status = Expect<Equal<R_ORIGIN_1['status'], 'ok'>>;
export type T_origin_1_ret = Expect<Equal<R_ORIGIN_1['returnData'], '0x00'>>;

// CALLER (0x33) - returns 0 (no message context stub)
export const BC_CALLER_1 = '0x33F3' as const; // CALLER; RETURN
export type R_CALLER_1 = ExecuteEvm<typeof BC_CALLER_1>;
export type T_caller_1_status = Expect<Equal<R_CALLER_1['status'], 'ok'>>;
export type T_caller_1_ret = Expect<Equal<R_CALLER_1['returnData'], '0x00'>>;

// ADDRESS (0x30) - returns 0x00 (no contract context stub)
export const BC_ADDRESS_1 = '0x30F3' as const; // ADDRESS; RETURN
export type R_ADDRESS_1 = ExecuteEvm<typeof BC_ADDRESS_1>;
export type T_address_1_status = Expect<Equal<R_ADDRESS_1['status'], 'ok'>>;
export type T_address_1_ret = Expect<Equal<R_ADDRESS_1['returnData'], '0x00'>>;

// CALLVALUE (0x34) - returns 0 (no message value stub)
export const BC_CALLVALUE_1 = '0x34F3' as const; // CALLVALUE; RETURN
export type R_CALLVALUE_1 = ExecuteEvm<typeof BC_CALLVALUE_1>;
export type T_callvalue_1_status = Expect<Equal<R_CALLVALUE_1['status'], 'ok'>>;
export type T_callvalue_1_ret = Expect<Equal<R_CALLVALUE_1['returnData'], '0x00'>>;

// MUL (0x02) - multiplication operation
// Test 1: 3 * 4 = 12 (0x03 * 0x04 = 0x0C)
export const BC_MUL_1 = '0x6003600402F3' as const; // PUSH1 03; PUSH1 04; MUL; RETURN
export type R_MUL_1 = ExecuteEvm<typeof BC_MUL_1>;
export type T_mul_1_status = Expect<Equal<R_MUL_1['status'], 'ok'>>;
export type T_mul_1_ret = Expect<Equal<R_MUL_1['returnData'], '0xC'>>;

// Test 2: 0xFF * 2 = 510 (0x1FE)
export const BC_MUL_2 = '0x60FF600202F3' as const; // PUSH1 FF; PUSH1 02; MUL; RETURN
export type R_MUL_2 = ExecuteEvm<typeof BC_MUL_2>;
export type T_mul_2_status = Expect<Equal<R_MUL_2['status'], 'ok'>>;
export type T_mul_2_ret = Expect<Equal<R_MUL_2['returnData'], '0x1FE'>>;

// Test 3: Stack underflow
export const BC_MUL_3 = '0x600102F3' as const; // PUSH1 01; MUL; RETURN (only 1 item on stack)
export type R_MUL_3 = ExecuteEvm<typeof BC_MUL_3>;
export type T_mul_3_status = Expect<Equal<R_MUL_3['status'], 'error'>>;
export type T_mul_3_reason = Expect<Equal<R_MUL_3['reason'], 'stack_underflow'>>;

// DIV (0x04) - integer division operation
// Test 1: 12 / 3 = 4 (0x0C / 0x03 = 0x04)
export const BC_DIV_1 = '0x6003600C04F3' as const; // PUSH1 03; PUSH1 0C; DIV; RETURN
export type R_DIV_1 = ExecuteEvm<typeof BC_DIV_1>;
export type T_div_1_status = Expect<Equal<R_DIV_1['status'], 'ok'>>;
export type T_div_1_ret = Expect<Equal<R_DIV_1['returnData'], '0x4'>>;

// Test 2: 10 / 3 = 3 (0x0A / 0x03 = 0x03)
export const BC_DIV_2 = '0x6003600A04F3' as const; // PUSH1 03; PUSH1 0A; DIV; RETURN
export type R_DIV_2 = ExecuteEvm<typeof BC_DIV_2>;
export type T_div_2_status = Expect<Equal<R_DIV_2['status'], 'ok'>>;
export type T_div_2_ret = Expect<Equal<R_DIV_2['returnData'], '0x3'>>;

// Test 3: 5 / 0 = 0 (division by zero)
export const BC_DIV_3 = '0x6000600504F3' as const; // PUSH1 00; PUSH1 05; DIV; RETURN
export type R_DIV_3 = ExecuteEvm<typeof BC_DIV_3>;
export type T_div_3_status = Expect<Equal<R_DIV_3['status'], 'ok'>>;
export type T_div_3_ret = Expect<Equal<R_DIV_3['returnData'], '0x00'>>;

// Test 4: Stack underflow
export const BC_DIV_4 = '0x600104F3' as const; // PUSH1 01; DIV; RETURN (only 1 item on stack)
export type R_DIV_4 = ExecuteEvm<typeof BC_DIV_4>;
export type T_div_4_status = Expect<Equal<R_DIV_4['status'], 'error'>>;
export type T_div_4_reason = Expect<Equal<R_DIV_4['reason'], 'stack_underflow'>>;

// Exact and insufficient budgets, including the pre-MUL stack on failed charge.
type MulExact = ExecuteEvm<typeof BC_MUL_1, 9>;
type MulShort = ExecuteEvm<typeof BC_MUL_1, 8>;
type MulProduct = Expect<Equal<MulExact['returnData'], '0xC'>>;
type MulGas = Expect<Equal<MulExact['gasUsed'], 9>>;
type MulBudget = Expect<Equal<MulShort['reason'], 'out_of_gas'>>;
type MulUncharged = Expect<Equal<MulShort['gasUsed'], 6>>;
type MulIntact = Expect<Equal<MulShort['stack'], ['0x04', '0x03']>>;
type MulUnderflowCharge = Expect<Equal<R_MUL_3['gasUsed'], 6>>;

// The top of the stack is the dividend. Cover both sides of the old 256-step cutoff.
type Div255 = Expect<Equal<ExecuteEvm<'0x600160FF04F3'>['returnData'], '0xFF'>>;
type Div256 = Expect<Equal<ExecuteEvm<'0x600161010004F3'>['returnData'], '0x100'>>;
type Div257 = Expect<Equal<ExecuteEvm<'0x600161010104F3'>['returnData'], '0x101'>>;
type Mod255 = Expect<Equal<ExecuteEvm<'0x600160FF06F3'>['returnData'], '0x00'>>;
type Mod256 = Expect<Equal<ExecuteEvm<'0x600161010006F3'>['returnData'], '0x00'>>;
type Mod257 = Expect<Equal<ExecuteEvm<'0x600161010106F3'>['returnData'], '0x00'>>;
type ModZero = Expect<Equal<ExecuteEvm<'0x6000600506F3'>['returnData'], '0x00'>>;
type ModRemainder = Expect<Equal<ExecuteEvm<'0x6003600A06F3'>['returnData'], '0x1'>>;
type ModUnderflow = Expect<Equal<ExecuteEvm<'0x600106'>['reason'], 'stack_underflow'>>;
type DivLarge = Expect<Equal<DivHex<'0x0304', '0x03'>, '0x101'>>;
type ModLarge = Expect<Equal<ModHex<'0x0304', '0x03'>, '0x1'>>;
type DivSmaller = Expect<Equal<DivHex<'0x1', '0x0100'>, '0x00'>>;
type DivAllDigits = Expect<Equal<DivHex<MaxWord, '0x03'>, '0x5555555555555555555555555555555555555555555555555555555555555555'>>;
type DivWide = Expect<Equal<DivHex<MaxWord, MaxWord>, '0x1'>>;
type ModWide = Expect<Equal<ModHex<MaxWord, MaxWord>, '0x00'>>;
type MulLarge = Expect<Equal<MulHex<'0x0101', '0x0101'>, '0x10201'>>;
type MulZero = Expect<Equal<MulHex<MaxWord, '0x00'>, '0x00'>>;
type MulWide = Expect<Equal<MulHex<MaxWord, MaxWord>, '0x1'>>;
type MulWrap = Expect<Equal<MulHex<MaxWord, '0x02'>, '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFE'>>;

// SHA3/KECCAK256 (0x20) tests
// Test 1: SHA3 of empty input (offset=0, size=0)
// Known: keccak256("") = 0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
export const BC_SHA3_1 = '0x6000600020F3' as const; // PUSH1 00; PUSH1 00; SHA3; RETURN
export type R_SHA3_1 = ExecuteEvm<typeof BC_SHA3_1>;
export type T_sha3_1_status = Expect<Equal<R_SHA3_1['status'], 'ok'>>;
export type T_sha3_1_ret = Expect<Equal<R_SHA3_1['returnData'], '0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470'>>;

// Test 2: Stack underflow (only 1 item on stack)
export const BC_SHA3_2 = '0x600020F3' as const; // PUSH1 00; SHA3; RETURN
export type R_SHA3_2 = ExecuteEvm<typeof BC_SHA3_2>;
export type T_sha3_2_status = Expect<Equal<R_SHA3_2['status'], 'error'>>;
export type T_sha3_2_reason = Expect<Equal<R_SHA3_2['reason'], 'stack_underflow'>>;

// Test 3: Basic status check (ensure sha3 executes)
export const BC_SHA3_3 = '0x6000600020F3' as const; // PUSH1 00; PUSH1 00; SHA3; RETURN
export type R_SHA3_3 = ExecuteEvm<typeof BC_SHA3_3>;
export type T_sha3_3_ok = Expect<Equal<R_SHA3_3['status'], 'ok'>>;

// Zero-cost instructions fit exactly. Failed charges leave the gas count unchanged.
type ZeroBudget = Expect<Equal<ExecuteEvm<'0x00', 0>['gasUsed'], 0>>;
type ExactBudget = Expect<Equal<ExecuteEvm<'0x6001F3', 3>['returnData'], '0x01'>>;
type OverBudget = Expect<Equal<ExecuteEvm<'0x6001F3', 2>['reason'], 'out_of_gas'>>;
type Uncharged = Expect<Equal<ExecuteEvm<'0x6001F3', 2>['gasUsed'], 0>>;
type UnionBudget = Expect<Equal<ExecuteEvm<'0x6001F3', 2 | 3>['reason'], 'out_of_gas'>>;
type BroadBudget = Expect<Equal<ExecuteEvm<'0x6001F3', number>['reason'], 'out_of_gas'>>;

type PossibleGas = Exec<['00'], [], [], {}, [], [] | [1], 0>;
type CheckAllCharges = Expect<Equal<PossibleGas['reason'], 'out_of_gas'>>;
