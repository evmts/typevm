// Minimal test utilities for type-level assertions
export type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (
  <T>() => T extends B ? 1 : 2
)
  ? true
  : false;

export type Expect<T extends true> = T;

// Tuple helpers
export type BuildTuple<
  N extends number,
  Acc extends unknown[] = []
> = Acc['length'] extends N ? Acc : BuildTuple<N, [...Acc, unknown]>;

export type Length<T extends unknown[]> = T['length'];

export type SplitAt<
  A extends unknown[],
  N extends number,
  Acc extends unknown[] = []
> = Acc['length'] extends N
  ? [Acc, A]
  : A extends [infer H, ...infer T]
  ? SplitAt<T, N, [...Acc, H]>
  : [Acc, []];

export type At<
  A extends unknown[],
  N extends number,
  I extends unknown[] = []
> = I['length'] extends N
  ? A extends [infer H, ...unknown[]]
    ? H
    : never
  : A extends [any, ...infer T]
  ? At<T, N, [...I, unknown]>
  : never;

export type ReplaceAt<
  A extends unknown[],
  N extends number,
  V,
  I extends unknown[] = [],
  Acc extends unknown[] = []
> = I['length'] extends N
  ? A extends [any, ...infer T]
    ? [...Acc, V, ...T]
    : Acc
  : A extends [infer H, ...infer T]
  ? ReplaceAt<T, N, V, [...I, unknown], [...Acc, H]>
  : Acc;

export type SwapAt<
  A extends unknown[],
  N extends number
> = A extends [infer H, ...infer T]
  ? ReplaceAt<ReplaceAt<A, N, H>, 0, At<A, N>>
  : A;

// String helpers
export type NormalizeHex<S extends string> = Uppercase<
  S extends `0x${infer R}` | `0X${infer R}` ? R : S
>;

export type JoinHex<
  A extends string[],
  Acc extends string = ''
> = A extends [infer H extends string, ...infer T extends string[]]
  ? JoinHex<T, `${Acc}${H}`>
  : Acc;

export type EnsureEven<S extends string> = `${S}` extends `${infer _}${infer _}${infer Rest}`
  ? Rest extends ''
    ? S
    : EnsureEven<Rest> extends string
    ? S
    : never
  : S extends ''
  ? S
  : never;

export type IsNever<T> = [T] extends [never] ? true : false;

// Hex helpers
export type HexBody<S extends string> = NormalizeHex<S>;

export type IsAllZeros<S extends string> = S extends ''
  ? true
  : S extends `${infer C}${infer R}`
  ? C extends '0'
    ? IsAllZeros<R>
    : false
  : false;

export type IsZeroHex<S extends string> = IsAllZeros<HexBody<S>>;

export type HexEq<A extends string, B extends string> = Equal<TrimHex<A>, TrimHex<B>>;

// Hex arithmetic types
export type HexDigit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

// Result of adding two hex digits: [carry (0 or 1), result digit]
export type HexAddResult<C extends 0 | 1, R extends HexDigit> = [C, R];

// Hex addition table (base 16)
type HexAddTableRow = [
  HexAddResult<0, '0'>, HexAddResult<0, '1'>, HexAddResult<0, '2'>, HexAddResult<0, '3'>,
  HexAddResult<0, '4'>, HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>,
  HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>,
  HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>
];

export type HexAdditionTable = {
  '0': HexAddTableRow;
  '1': [HexAddResult<0, '1'>, HexAddResult<0, '2'>, HexAddResult<0, '3'>, HexAddResult<0, '4'>, HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>];
  '2': [HexAddResult<0, '2'>, HexAddResult<0, '3'>, HexAddResult<0, '4'>, HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>];
  '3': [HexAddResult<0, '3'>, HexAddResult<0, '4'>, HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>];
  '4': [HexAddResult<0, '4'>, HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>];
  '5': [HexAddResult<0, '5'>, HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>];
  '6': [HexAddResult<0, '6'>, HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>];
  '7': [HexAddResult<0, '7'>, HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>];
  '8': [HexAddResult<0, '8'>, HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>];
  '9': [HexAddResult<0, '9'>, HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>];
  'A': [HexAddResult<0, 'A'>, HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>];
  'B': [HexAddResult<0, 'B'>, HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>, HexAddResult<1, 'A'>];
  'C': [HexAddResult<0, 'C'>, HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>, HexAddResult<1, 'A'>, HexAddResult<1, 'B'>];
  'D': [HexAddResult<0, 'D'>, HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>, HexAddResult<1, 'A'>, HexAddResult<1, 'B'>, HexAddResult<1, 'C'>];
  'E': [HexAddResult<0, 'E'>, HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>, HexAddResult<1, 'A'>, HexAddResult<1, 'B'>, HexAddResult<1, 'C'>, HexAddResult<1, 'D'>];
  'F': [HexAddResult<0, 'F'>, HexAddResult<1, '0'>, HexAddResult<1, '1'>, HexAddResult<1, '2'>, HexAddResult<1, '3'>, HexAddResult<1, '4'>, HexAddResult<1, '5'>, HexAddResult<1, '6'>, HexAddResult<1, '7'>, HexAddResult<1, '8'>, HexAddResult<1, '9'>, HexAddResult<1, 'A'>, HexAddResult<1, 'B'>, HexAddResult<1, 'C'>, HexAddResult<1, 'D'>, HexAddResult<1, 'E'>];
};

// Map hex digit to index 0-15
type HexToIndex = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, 'A': 10, 'B': 11, 'C': 12, 'D': 13, 'E': 14, 'F': 15
};

// Look up addition result
type LookupHexAdd<A extends HexDigit, B extends HexDigit> =
  HexAdditionTable[A][HexToIndex[B]];

// Add two hex digit strings with carry
type AddHexDigitWithCarry<A extends HexDigit, B extends HexDigit, Carry extends 0 | 1> =
  Carry extends 0
    ? LookupHexAdd<A, B>
    : LookupHexAdd<A, B> extends [infer C extends 0 | 1, infer R extends HexDigit]
      ? C extends 0
        ? LookupHexAdd<R, '1'>  // Add carry to result
        : [1, LookupHexAdd<R, '1'>[1]]  // Preserve carry-out and still add carry-in.
      : never;

// Count the actual digits already present. A longer word needs no padding.
type PadHexLeft<S extends string, TargetLen extends number> =
  HexStringToDigits<S> extends [...BuildTuple<TargetLen>, ...unknown[]]
    ? S
    : PadHexLeft<`0${S}`, TargetLen>;

// Split hex string into array of single hex digits
type HexStringToDigits<S extends string, Acc extends HexDigit[] = []> =
  S extends `${infer D extends HexDigit}${infer Rest}`
    ? HexStringToDigits<Rest, [...Acc, D]>
    : Acc;

// Use the tail-recursive join for full-width results, including bit shifts.
type HexDigitsToString<Digits extends HexDigit[]> = JoinHex<Digits>;

// Remove leading zeros
type TrimLeadingZeros<S extends string> =
  S extends '0'
    ? '0'
    : S extends `0${infer Rest}`
      ? Rest extends ''
        ? '0'
        : TrimLeadingZeros<Rest>
      : S;

// Compare lengths independently of the literal digits in each operand.
type MaxLength<A extends unknown[], B extends unknown[]> =
  A extends [...BuildTuple<B['length']>, ...unknown[]] ? A['length'] : B['length'];

// Helper to get string length as number
type StringLength<S extends string, Acc extends unknown[] = []> =
  S extends `${infer _}${infer Rest}`
    ? StringLength<Rest, [...Acc, unknown]>
    : Acc['length'];

// Adjacent template inferences split off the first character. Keep a
// sliding window so the result is the suffix even when S is longer than N.
type TakeLast<S extends string, N extends number, Window extends string[] = []> =
  S extends `${infer Head}${infer Rest}`
    ? Window['length'] extends N
      ? [...Window, Head] extends [unknown, ...infer Tail extends string[]]
        ? TakeLast<Rest, N, Tail>
        : never
      : TakeLast<Rest, N, [...Window, Head]>
    : JoinHex<Window>;

// Take first N characters from string
type TakeFirst<S extends string, N extends number, Acc extends string = '', Count extends unknown[] = []> =
  Count['length'] extends N
    ? Acc
    : S extends `${infer C}${infer Rest}`
      ? TakeFirst<Rest, N, `${Acc}${C}`, [...Count, unknown]>
      : Acc;

// Pad to u256 (64 hex digits) and take last 64 (simulates overflow)
export type WrapU256<S extends string> =
  StringLength<S> extends infer Len extends number
    ? Len extends 64
      ? S
      : Len extends 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63
        ? S  // Less than 64, no overflow
        : TakeLast<S, 64>  // More than 64, take last 64
    : never;

// Process low digits first without building and repeatedly padding tuples.
type ReverseHex<S extends string, Acc extends string = ''> =
  S extends `${infer D extends HexDigit}${infer Rest}` ? ReverseHex<Rest, `${D}${Acc}`> : Acc;
type Column<S extends string> =
  S extends `${infer D extends HexDigit}${infer Rest}` ? [D, Rest] : ['0', ''];

// A - B is A + ~B + 1 at the wider operand's width. In subtraction mode
// the final carry indicates whether the result is nonnegative.
type SumColumns<
  A extends string,
  B extends string,
  Subtract extends Bit = 0,
  Carry extends Bit = Subtract,
  Sum extends string = ''
> = `${A}${B}` extends ''
  ? [Carry, Sum]
  : Column<A> extends [infer X extends HexDigit, infer RestA extends string]
    ? Column<B> extends [infer Y extends HexDigit, infer RestB extends string]
      ? AddHexDigitWithCarry<X, Subtract extends 1 ? DigitNot<Y> : Y, Carry> extends
          [infer NewCarry extends Bit, infer D extends HexDigit]
        ? SumColumns<RestA, RestB, Subtract, NewCarry, `${D}${Sum}`>
        : never
      : never
    : never;

type AddHexRaw<A extends string, B extends string> =
  A extends '' ? B extends '' ? '00' : B
  : B extends '' ? A
  : SumColumns<ReverseHex<A>, ReverseHex<B>> extends [infer Carry extends Bit, infer Sum extends string]
    ? Carry extends 1 ? `1${Sum}` : TrimLeadingZeros<Sum>
    : never;

// Add two hex values with 0x prefix and wrap to u256
export type AddHex<A extends string, B extends string> =
  `0x${WrapU256<AddHexRaw<NormalizeHex<A>, NormalizeHex<B>>>}`;

// Bitwise helpers
export type Bit = 0 | 1;

type BitNot<B extends Bit> = B extends 1 ? 0 : 1;
type BitAnd<A extends Bit, B extends Bit> = A extends 1 ? (B extends 1 ? 1 : 0) : 0;
type BitOr<A extends Bit, B extends Bit> = A extends 1 ? 1 : (B extends 1 ? 1 : 0);
type BitXor<A extends Bit, B extends Bit> = A extends B ? 0 : 1;

// Map hex digit to 4-bit tuple (most-significant bit first)
type DigitBitsMap = {
  '0': [0, 0, 0, 0]; '1': [0, 0, 0, 1]; '2': [0, 0, 1, 0]; '3': [0, 0, 1, 1];
  '4': [0, 1, 0, 0]; '5': [0, 1, 0, 1]; '6': [0, 1, 1, 0]; '7': [0, 1, 1, 1];
  '8': [1, 0, 0, 0]; '9': [1, 0, 0, 1]; 'A': [1, 0, 1, 0]; 'B': [1, 0, 1, 1];
  'C': [1, 1, 0, 0]; 'D': [1, 1, 0, 1]; 'E': [1, 1, 1, 0]; 'F': [1, 1, 1, 1];
};

type BitsToDigitMap = {
  '[0,0,0,0]': '0'; '[0,0,0,1]': '1'; '[0,0,1,0]': '2'; '[0,0,1,1]': '3';
  '[0,1,0,0]': '4'; '[0,1,0,1]': '5'; '[0,1,1,0]': '6'; '[0,1,1,1]': '7';
  '[1,0,0,0]': '8'; '[1,0,0,1]': '9'; '[1,0,1,0]': 'A'; '[1,0,1,1]': 'B';
  '[1,1,0,0]': 'C'; '[1,1,0,1]': 'D'; '[1,1,1,0]': 'E'; '[1,1,1,1]': 'F';
};

type BitsToDigit<B extends [Bit, Bit, Bit, Bit]> =
  B extends [infer b3 extends Bit, infer b2 extends Bit, infer b1 extends Bit, infer b0 extends Bit]
    ? BitsToDigitMap[`[${b3},${b2},${b1},${b0}]`]
    : never;

type DigitNot<D extends HexDigit> = BitsToDigit<[
  BitNot<DigitBitsMap[D][0] & Bit>,
  BitNot<DigitBitsMap[D][1] & Bit>,
  BitNot<DigitBitsMap[D][2] & Bit>,
  BitNot<DigitBitsMap[D][3] & Bit>
]>;

type DigitAnd<A extends HexDigit, B extends HexDigit> = BitsToDigit<[
  BitAnd<DigitBitsMap[A][0] & Bit, DigitBitsMap[B][0] & Bit>,
  BitAnd<DigitBitsMap[A][1] & Bit, DigitBitsMap[B][1] & Bit>,
  BitAnd<DigitBitsMap[A][2] & Bit, DigitBitsMap[B][2] & Bit>,
  BitAnd<DigitBitsMap[A][3] & Bit, DigitBitsMap[B][3] & Bit>
]>;

type DigitOr<A extends HexDigit, B extends HexDigit> = BitsToDigit<[
  BitOr<DigitBitsMap[A][0] & Bit, DigitBitsMap[B][0] & Bit>,
  BitOr<DigitBitsMap[A][1] & Bit, DigitBitsMap[B][1] & Bit>,
  BitOr<DigitBitsMap[A][2] & Bit, DigitBitsMap[B][2] & Bit>,
  BitOr<DigitBitsMap[A][3] & Bit, DigitBitsMap[B][3] & Bit>
]>;

type DigitXor<A extends HexDigit, B extends HexDigit> = BitsToDigit<[
  BitXor<DigitBitsMap[A][0] & Bit, DigitBitsMap[B][0] & Bit>,
  BitXor<DigitBitsMap[A][1] & Bit, DigitBitsMap[B][1] & Bit>,
  BitXor<DigitBitsMap[A][2] & Bit, DigitBitsMap[B][2] & Bit>,
  BitXor<DigitBitsMap[A][3] & Bit, DigitBitsMap[B][3] & Bit>
]>;

// Map over hex string digits
type MapHexDigits<S extends string, F extends (d: HexDigit) => string> =
  S extends `${infer D extends HexDigit}${infer R}`
    ? `${ReturnType<F & ((d: HexDigit) => string)>}${MapHexDigits<R, F>}`
    : '';

// Implement NOT for a 64-hex-digit body
type NotHexBody<S extends string> =
  S extends `${infer D extends HexDigit}${infer R}`
    ? `${DigitNot<D>}${NotHexBody<R>}`
    : '';

// Implement AND/OR/XOR for 64-hex-digit bodies
type AndHexBody<A extends string, B extends string> =
  A extends `${infer Da extends HexDigit}${infer Ra}`
    ? B extends `${infer Db extends HexDigit}${infer Rb}`
      ? `${DigitAnd<Da, Db>}${AndHexBody<Ra, Rb>}`
      : ''
    : '';

type OrHexBody<A extends string, B extends string> =
  A extends `${infer Da extends HexDigit}${infer Ra}`
    ? B extends `${infer Db extends HexDigit}${infer Rb}`
      ? `${DigitOr<Da, Db>}${OrHexBody<Ra, Rb>}`
      : ''
    : '';

type XorHexBody<A extends string, B extends string> =
  A extends `${infer Da extends HexDigit}${infer Ra}`
    ? B extends `${infer Db extends HexDigit}${infer Rb}`
      ? `${DigitXor<Da, Db>}${XorHexBody<Ra, Rb>}`
      : ''
    : '';

// Public bitwise hex ops (0x-prefixed), operating on 256-bit words
// Efficient left pad to 64 by prefixing a 64-zero string and taking the last 64 chars
type Z64 = '0000000000000000000000000000000000000000000000000000000000000000';
type PadToU256Body<S extends string> = TakeLast<`${Z64}${NormalizeHex<S>}`, 64>;

type IsSpecificString<S extends string> = string extends S ? false : true;

export type NotHex<A extends string> = IsSpecificString<A> extends true
  ? `0x${TakeLast<`${'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF'}${NotHexBody<NormalizeHex<A>>}`, 64>}`
  : never;
// (AND/OR/XOR helpers intentionally not exported yet to keep type instantiation light)
// Bitwise: AND/OR/XOR on hex strings (trimmed, right-aligned)
type MapDigitsAnd<A extends HexDigit[], B extends HexDigit[], Acc extends HexDigit[] = []> =
  A extends [infer Ha extends HexDigit, ...infer Ta extends HexDigit[]]
    ? B extends [infer Hb extends HexDigit, ...infer Tb extends HexDigit[]]
      ? MapDigitsAnd<Ta, Tb, [...Acc, DigitAnd<Ha, Hb>]>
      : Acc
    : Acc;

type MapDigitsOr<A extends HexDigit[], B extends HexDigit[], Acc extends HexDigit[] = []> =
  A extends [infer Ha extends HexDigit, ...infer Ta extends HexDigit[]]
    ? B extends [infer Hb extends HexDigit, ...infer Tb extends HexDigit[]]
      ? MapDigitsOr<Ta, Tb, [...Acc, DigitOr<Ha, Hb>]>
      : Acc
    : Acc;

type MapDigitsXor<A extends HexDigit[], B extends HexDigit[], Acc extends HexDigit[] = []> =
  A extends [infer Ha extends HexDigit, ...infer Ta extends HexDigit[]]
    ? B extends [infer Hb extends HexDigit, ...infer Tb extends HexDigit[]]
      ? MapDigitsXor<Ta, Tb, [...Acc, DigitXor<Ha, Hb>]>
      : Acc
    : Acc;

type BitwisePrep<
  A extends string,
  B extends string
> = HexStringToDigits<NormalizeHex<A>> extends infer AD extends HexDigit[]
  ? HexStringToDigits<NormalizeHex<B>> extends infer BD extends HexDigit[]
    ? MaxLength<AD, BD> extends infer ML extends number
      ? PadHexLeft<NormalizeHex<A>, ML> extends infer PA extends string
        ? PadHexLeft<NormalizeHex<B>, ML> extends infer PB extends string
          ? [HexStringToDigits<PA>, HexStringToDigits<PB>]
          : never
        : never
      : never
    : never
  : never;

type DigitsToTrimmedHex<D extends HexDigit[]> = TrimLeadingZeros<HexDigitsToString<D>> extends infer S extends string
  ? S extends ''
    ? '0'
    : S
  : '0';

export type AndHex<A extends string, B extends string> =
  BitwisePrep<A, B> extends [infer AD extends HexDigit[], infer BD extends HexDigit[]]
    ? `0x${DigitsToTrimmedHex<MapDigitsAnd<AD, BD>>}`
    : '0x0';

export type OrHex<A extends string, B extends string> =
  BitwisePrep<A, B> extends [infer AD extends HexDigit[], infer BD extends HexDigit[]]
    ? `0x${DigitsToTrimmedHex<MapDigitsOr<AD, BD>>}`
    : '0x0';

export type XorHex<A extends string, B extends string> =
  BitwisePrep<A, B> extends [infer AD extends HexDigit[], infer BD extends HexDigit[]]
    ? `0x${DigitsToTrimmedHex<MapDigitsXor<AD, BD>>}`
    : '0x0';

// BYTE helper (index 0..31 from most significant byte)
type ByteIndexMap = {
  '0': 0; '1': 1; '2': 2; '3': 3; '4': 4; '5': 5; '6': 6; '7': 7; '8': 8; '9': 9;
  'A': 10; 'B': 11; 'C': 12; 'D': 13; 'E': 14; 'F': 15;
  '10': 16; '11': 17; '12': 18; '13': 19; '14': 20; '15': 21; '16': 22; '17': 23; '18': 24; '19': 25;
  '1A': 26; '1B': 27; '1C': 28; '1D': 29; '1E': 30; '1F': 31;
};

type ParseByteIndex<S extends string> = TrimLeadingZeros<NormalizeHex<S>> extends infer T extends string
  ? T extends keyof ByteIndexMap
    ? ByteIndexMap[T]
    : never
  : never;

type HexBodyToBytes<S extends string, Acc extends string[] = []> =
  S extends `${infer A extends HexDigit}${infer B extends HexDigit}${infer R}`
    ? HexBodyToBytes<R, [...Acc, `${A}${B}`]>
    : Acc;

// An index outside 0..31 returns zero. Do not pass never to the tuple lookup.
export type ByteAtHex<Index extends string, Word extends string> =
  [ParseByteIndex<Index>] extends [never]
    ? '0x00'
    : ParseByteIndex<Index> extends infer I extends number
      ? HexBody<PadToU256Body<Word>> extends infer Body extends string
        ? HexBodyToBytes<Body> extends infer Bytes extends string[]
          ? At<Bytes, I> extends infer Pair extends string
            ? `0x${TrimLeadingZeros<Pair>}`
            : '0x00'
          : '0x00'
        : '0x00'
      : '0x00';

// SIGNEXTEND helpers (index 0 = least-significant byte)
type IndexToPos<I extends number> =
  I extends 0 ? 31 : I extends 1 ? 30 : I extends 2 ? 29 : I extends 3 ? 28 :
  I extends 4 ? 27 : I extends 5 ? 26 : I extends 6 ? 25 : I extends 7 ? 24 :
  I extends 8 ? 23 : I extends 9 ? 22 : I extends 10 ? 21 : I extends 11 ? 20 :
  I extends 12 ? 19 : I extends 13 ? 18 : I extends 14 ? 17 : I extends 15 ? 16 :
  I extends 16 ? 15 : I extends 17 ? 14 : I extends 18 ? 13 : I extends 19 ? 12 :
  I extends 20 ? 11 : I extends 21 ? 10 : I extends 22 ? 9 : I extends 23 ? 8 :
  I extends 24 ? 7 : I extends 25 ? 6 : I extends 26 ? 5 : I extends 27 ? 4 :
  I extends 28 ? 3 : I extends 29 ? 2 : I extends 30 ? 1 : I extends 31 ? 0 : never;

type HiNibble<B extends string> = B extends `${infer H extends HexDigit}${HexDigit}` ? H : '0';
type IsHiBitSet<B extends string> = HiNibble<B> extends '8' | '9' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' ? true : false;

type MapFill<Arr extends string[], V extends string, Acc extends string[] = []> =
  Arr extends [any, ...infer T extends string[]]
    ? MapFill<T, V, [...Acc, V]>
    : Acc;

export type SignExtendHex<Index extends string, Word extends string> =
  ParseByteIndex<Index> extends infer I extends number
    ? HexBody<PadToU256Body<Word>> extends infer Body extends string
      ? HexBodyToBytes<Body> extends infer Bytes extends string[]
        ? IndexToPos<I> extends infer Pos extends number
          ? SplitAt<Bytes, Pos> extends [infer Upper extends string[], infer LowerAll extends string[]]
            ? LowerAll extends [infer Boundary extends string, ...infer LowerTail extends string[]]
              ? IsHiBitSet<Boundary & string> extends true
                ? `0x${JoinHex<[...MapFill<Upper, 'FF'>, Boundary & string, ...LowerTail & string[]]>}`
                : `0x${TrimLeadingZeros<JoinHex<[...MapFill<Upper, '00'>, Boundary & string, ...LowerTail & string[]]>>}`
              : `0x${TrimLeadingZeros<JoinHex<Bytes>>}`
            : `0x${TrimLeadingZeros<JoinHex<Bytes>>}`
          : `0x${TrimLeadingZeros<JoinHex<Bytes>>}`
        : '0x00'
      : '0x00'
    : '0x00';

// Unsigned hex comparison helpers
type DigitVal = {
  '0': 0; '1': 1; '2': 2; '3': 3; '4': 4; '5': 5; '6': 6; '7': 7;
  '8': 8; '9': 9; 'A': 10; 'B': 11; 'C': 12; 'D': 13; 'E': 14; 'F': 15;
};

type NumLT<A extends number, B extends number> =
  BuildTuple<A> extends [...BuildTuple<B>, ...infer _]
    ? false
    : BuildTuple<B> extends [...BuildTuple<A>, ...infer _]
      ? true
      : false;

type CmpDigits<A extends string, B extends string> =
  A extends `${infer Da extends HexDigit}${infer Ra}`
    ? B extends `${infer Db extends HexDigit}${infer Rb}`
      ? Equal<Da, Db> extends true
        ? CmpDigits<Ra, Rb>
        : NumLT<DigitVal[Da], DigitVal[Db]>
      : false
    : false;

type TrimHex<S extends string> = TrimLeadingZeros<NormalizeHex<S>> extends infer T extends string
  ? T extends ''
    ? '0'
    : T
  : never;

type StrLen<S extends string> = StringLength<S>;

export type HexLT<A extends string, B extends string> =
  TrimHex<A> extends infer TA extends string
    ? TrimHex<B> extends infer TB extends string
      ? StrLen<TA> extends infer LA extends number
        ? StrLen<TB> extends infer LB extends number
          ? LA extends LB
            ? CmpDigits<TA, TB>
            : NumLT<LA, LB>
          : false
        : false
      : false
    : false;

export type HexGT<A extends string, B extends string> =
  HexLT<B, A>;

// Subtraction via two's complement: A - B = A + (~B + 1) mod 2^256
export type SubHex<A extends string, B extends string> = AddHex<A, AddHex<NotHex<B>, '0x1'>>;

// Signed comparisons (two's complement semantics)
type FirstDigit<S extends string> = S extends `${infer D extends HexDigit}${string}` ? D : '0';
type IsNeg<S extends string> = FirstDigit<PadToU256Body<S>> extends '8' | '9' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' ? true : false;

export type HexSLT<A extends string, B extends string> =
  IsNeg<A> extends true
    ? IsNeg<B> extends false
      ? true
      : HexLT<PadToU256Body<A>, PadToU256Body<B>>
    : IsNeg<B> extends true
    ? false
    : HexLT<A, B>;

export type HexSGT<A extends string, B extends string> = HexSLT<B, A>;

// TEMP sanity checks (will be removed later)
// Note: keep bitwise helpers lightweight; avoid extra compile-time tests here.

// Shift operations (SHL/SHR/SAR)
type RepeatChar<C extends string, N extends number, Acc extends string[] = []> =
  Acc['length'] extends N ? JoinHex<Acc> : RepeatChar<C, N, [...Acc, C]>;

type Fill<N extends number, V, Acc extends V[] = []> = Acc['length'] extends N ? Acc : Fill<N, V, [...Acc, V]>;

// Extract last byte (mod 256) of the shift count
type LastByte<S extends string> = TakeLast<PadHexLeft<NormalizeHex<S>, 2>, 2>;
type LB_H<S extends string> = LastByte<S> extends `${infer H extends HexDigit}${HexDigit}` ? H : '0';
type LB_L<S extends string> = LastByte<S> extends `${HexDigit}${infer L extends HexDigit}` ? L : '0';

type Times4Map = { 0: 0; 1: 4; 2: 8; 3: 12; 4: 16; 5: 20; 6: 24; 7: 28; 8: 32; 9: 36; 10: 40; 11: 44; 12: 48; 13: 52; 14: 56; 15: 60 };
type Div4Map = { 0: 0; 1: 0; 2: 0; 3: 0; 4: 1; 5: 1; 6: 1; 7: 1; 8: 2; 9: 2; 10: 2; 11: 2; 12: 3; 13: 3; 14: 3; 15: 3 };
type Mod4Map = { 0: 0; 1: 1; 2: 2; 3: 3; 4: 0; 5: 1; 6: 2; 7: 3; 8: 0; 9: 1; 10: 2; 11: 3; 12: 0; 13: 1; 14: 2; 15: 3 };

type NumAdd<A extends number, B extends number> = [...BuildTuple<A>, ...BuildTuple<B>]['length'];

// At or above the word width, the public shift operations return their
// saturated result instead of wrapping the shift count modulo 256.
type NibbleShift<S extends string> = HexLT<S, '0x100'> extends true
  ? NumAdd<Times4Map[DigitVal[LB_H<S>]], Div4Map[DigitVal[LB_L<S>]]>
  : 64;
type BitRemainder<S extends string> = Mod4Map[DigitVal[LB_L<S>]];

// Nibble shifts across arrays of 64 hex digits
type ShiftLeftNibblesStr<Body extends string, K extends number> = TakeLast<`${Body}${RepeatChar<'0', K>}`, 64>;
type ShiftRightNibblesStr<Body extends string, K extends number, Pad extends HexDigit = '0'> = TakeFirst<`${RepeatChar<Pad, K>}${Body}`, 64>;

// Bit remainder shifts across digits using bit tuples (most-significant bit first)
type LeftShiftNibble1<Hi extends HexDigit, Lo extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Hi][1] & Bit, DigitBitsMap[Hi][2] & Bit, DigitBitsMap[Hi][3] & Bit, DigitBitsMap[Lo][0] & Bit
]>;
type LeftShiftNibble2<Hi extends HexDigit, Lo extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Hi][2] & Bit, DigitBitsMap[Hi][3] & Bit, DigitBitsMap[Lo][0] & Bit, DigitBitsMap[Lo][1] & Bit
]>;
type LeftShiftNibble3<Hi extends HexDigit, Lo extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Hi][3] & Bit, DigitBitsMap[Lo][0] & Bit, DigitBitsMap[Lo][1] & Bit, DigitBitsMap[Lo][2] & Bit
]>;

type RightShiftNibble1<Prev extends HexDigit, Curr extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Prev][3] & Bit, DigitBitsMap[Curr][0] & Bit, DigitBitsMap[Curr][1] & Bit, DigitBitsMap[Curr][2] & Bit
]>;
type RightShiftNibble2<Prev extends HexDigit, Curr extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Prev][2] & Bit, DigitBitsMap[Prev][3] & Bit, DigitBitsMap[Curr][0] & Bit, DigitBitsMap[Curr][1] & Bit
]>;
type RightShiftNibble3<Prev extends HexDigit, Curr extends HexDigit> = BitsToDigit<[
  DigitBitsMap[Prev][1] & Bit, DigitBitsMap[Prev][2] & Bit, DigitBitsMap[Prev][3] & Bit, DigitBitsMap[Curr][0] & Bit
]>;

type LeftShiftRemainderDigits<Arr extends HexDigit[], R extends 0 | 1 | 2 | 3, Acc extends HexDigit[] = []> =
  R extends 0
    ? Arr
    : Arr extends [infer H extends HexDigit, ...infer T extends HexDigit[]]
      ? T extends [infer N extends HexDigit, ...any]
        ? R extends 1
          ? LeftShiftRemainderDigits<T, R, [...Acc, LeftShiftNibble1<H, N>]>
          : R extends 2
          ? LeftShiftRemainderDigits<T, R, [...Acc, LeftShiftNibble2<H, N>]>
          : LeftShiftRemainderDigits<T, R, [...Acc, LeftShiftNibble3<H, N>]>
        : R extends 1
          ? [...Acc, LeftShiftNibble1<H, '0'>]
          : R extends 2
          ? [...Acc, LeftShiftNibble2<H, '0'>]
          : [...Acc, LeftShiftNibble3<H, '0'>]
      : Acc;

type RightShiftRemainderDigits<Arr extends HexDigit[], R extends 0 | 1 | 2 | 3, Pad extends HexDigit = '0', Acc extends HexDigit[] = [], Prev extends HexDigit = Pad> =
  R extends 0
    ? Arr
    : Arr extends [infer H extends HexDigit, ...infer T extends HexDigit[]]
      ? R extends 1
        ? RightShiftRemainderDigits<T, R, Pad, [...Acc, RightShiftNibble1<Prev, H>], H>
        : R extends 2
        ? RightShiftRemainderDigits<T, R, Pad, [...Acc, RightShiftNibble2<Prev, H>], H>
        : RightShiftRemainderDigits<T, R, Pad, [...Acc, RightShiftNibble3<Prev, H>], H>
      : Acc;

// Public shift APIs
export type ShlHex<Shift extends string, Word extends string> =
  NibbleShift<Shift> extends infer K extends number
    ? BitRemainder<Shift> extends infer R extends 0 | 1 | 2 | 3
      ? NumLT<K, 64> extends true
        ? R extends 0
          ? `0x${TrimLeadingZeros<ShiftLeftNibblesStr<PadToU256Body<Word>, K>>}`
          : HexStringToDigits<ShiftLeftNibblesStr<PadToU256Body<Word>, K>> extends infer D2 extends HexDigit[]
            ? LeftShiftRemainderDigits<D2, R> extends infer Out extends HexDigit[]
              ? `0x${TrimLeadingZeros<HexDigitsToString<Out>>}`
              : '0x0'
            : '0x0'
        : '0x0'
      : '0x0'
    : '0x0';

export type ShrHex<Shift extends string, Word extends string> =
  NibbleShift<Shift> extends infer K extends number
    ? BitRemainder<Shift> extends infer R extends 0 | 1 | 2 | 3
      ? NumLT<K, 64> extends true
        ? R extends 0
          ? `0x${TrimLeadingZeros<ShiftRightNibblesStr<PadToU256Body<Word>, K, '0'>>}`
          : HexStringToDigits<ShiftRightNibblesStr<PadToU256Body<Word>, K, '0'>> extends infer D2 extends HexDigit[]
            ? RightShiftRemainderDigits<D2, R, '0'> extends infer Out extends HexDigit[]
              ? `0x${TrimLeadingZeros<HexDigitsToString<Out>>}`
              : '0x0'
            : '0x0'
        : '0x0'
      : '0x0'
    : '0x0';

export type SarHex<Shift extends string, Word extends string> =
  NibbleShift<Shift> extends infer K extends number
    ? BitRemainder<Shift> extends infer R extends 0 | 1 | 2 | 3
      ? NumLT<K, 64> extends true
        ? IsNeg<Word> extends true
          ? R extends 0
            ? `0x${TrimLeadingZeros<ShiftRightNibblesStr<PadToU256Body<Word>, K, 'F'>>}`
            : HexStringToDigits<ShiftRightNibblesStr<PadToU256Body<Word>, K, 'F'>> extends infer D2 extends HexDigit[]
              ? RightShiftRemainderDigits<D2, R, 'F'> extends infer Out1 extends HexDigit[]
                ? `0x${TrimLeadingZeros<HexDigitsToString<Out1>>}`
                : '0x0'
              : '0x0'
          : R extends 0
            ? `0x${TrimLeadingZeros<ShiftRightNibblesStr<PadToU256Body<Word>, K, '0'>>}`
            : HexStringToDigits<ShiftRightNibblesStr<PadToU256Body<Word>, K, '0'>> extends infer D3 extends HexDigit[]
              ? RightShiftRemainderDigits<D3, R, '0'> extends infer Out0 extends HexDigit[]
                ? `0x${TrimLeadingZeros<HexDigitsToString<Out0>>}`
                : '0x0'
              : '0x0'
      : IsNeg<Word> extends true ? '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF' : '0x0'
    : '0x0'
  : '0x0';

// Process one hex digit per step. Keep the multiples unwrapped so a divisor
// near 2^256 cannot overflow and look smaller than the current remainder.
type WordBody<S extends string> = TrimLeadingZeros<WrapU256<TrimHex<S>>>;
type WordResult<S extends string> = TrimLeadingZeros<S> extends infer D extends string
  ? D extends '0' | '' ? '0x00' : `0x${D}`
  : never;
type Multiples<
  D extends string,
  Twice extends string = AddHexRaw<D, D>,
  Four extends string = AddHexRaw<Twice, Twice>
> = [AddHexRaw<Four, Four>, Four, Twice, D];

// Long division. At each digit the partial dividend is less than 16 times
// the divisor, so four comparisons determine the next quotient digit.
type DivideDigit<
  Remainder extends string,
  Factors extends string[],
  Bits extends Bit[] = []
> = Factors extends [infer F extends string, ...infer Rest extends string[]]
  ? SumColumns<ReverseHex<Remainder>, ReverseHex<F>, 1> extends [1, infer Difference extends string]
    ? DivideDigit<TrimLeadingZeros<Difference>, Rest, [...Bits, 1]>
    : DivideDigit<Remainder, Rest, [...Bits, 0]>
  : Bits extends [Bit, Bit, Bit, Bit] ? [BitsToDigit<Bits>, Remainder] : never;

type DivideDigits<
  Dividend extends string,
  Factors extends string[],
  Quotient extends string = '',
  Remainder extends string = '0'
> = Dividend extends `${infer D extends HexDigit}${infer Rest}`
  ? HexLT<`${Remainder}${D}`, Factors[3]> extends true
    ? DivideDigits<Rest, Factors, `${Quotient}0`, `${Remainder}${D}`>
    : DivideDigit<`${Remainder}${D}`, Factors> extends [infer Q extends HexDigit, infer R extends string]
      ? DivideDigits<Rest, Factors, `${Quotient}${Q}`, R>
      : never
  : [WordResult<Quotient>, WordResult<Remainder>];

type DivMod<A extends string, B extends string> =
  B extends '0' ? ['0x00', '0x00']
  : B extends '1' ? [WordResult<A>, '0x00']
  : DivideDigits<A, Multiples<B>>;

export type DivHex<A extends string, B extends string> =
  DivMod<WordBody<A>, WordBody<B>> extends [infer Q extends string, string] ? Q : never;
export type ModHex<A extends string, B extends string> =
  DivMod<WordBody<A>, WordBody<B>> extends [string, infer R extends string] ? R : never;

// Keep each digit's partial product independent of the running value so the
// compiler can reuse it whenever the same digit appears again.
type MultiplyDigit<
  Bits extends Bit[],
  Factors extends string[],
  Product extends string = '0'
> = Bits extends [infer B extends Bit, ...infer Tail extends Bit[]]
  ? Factors extends [infer F extends string, ...infer Rest extends string[]]
    ? MultiplyDigit<Tail, Rest, B extends 1 ? AddHexRaw<Product, F> : Product>
    : never
  : Product;

// The sum is below 31 * 2^256, so at most two high digits can overflow.
// Avoid building a 64-element sliding window for every multiplier digit.
type TrimProduct<S extends string> = StringLength<S> extends infer N
  ? N extends 66 ? S extends `${infer _}${infer _}${infer Rest}` ? Rest : never
  : N extends 65 ? S extends `${infer _}${infer Rest}` ? Rest : never
  : S
  : never;

// Accumulate (previous product * 16) + (digit * multiplicand) modulo 2^256.
type MultiplyDigits<
  Multiplier extends string,
  Factors extends string[],
  Product extends string = '0'
> = Multiplier extends `${infer D extends HexDigit}${infer Rest}`
  ? MultiplyDigits<Rest, Factors, TrimProduct<AddHexRaw<`${Product}0`, MultiplyDigit<DigitBitsMap[D], Factors>>>>
  : WordResult<Product>;

export type MulHex<A extends string, B extends string> =
  HexLT<A, B> extends true
    ? MultiplyDigits<WordBody<A>, Multiples<WordBody<B>>>
    : MultiplyDigits<WordBody<B>, Multiples<WordBody<A>>>;

// Convert array length to hex string (supports 0-255)
type LengthToHexMap = {
  0: '0x00'; 1: '0x01'; 2: '0x02'; 3: '0x03'; 4: '0x04'; 5: '0x05'; 6: '0x06'; 7: '0x07';
  8: '0x08'; 9: '0x09'; 10: '0x0A'; 11: '0x0B'; 12: '0x0C'; 13: '0x0D'; 14: '0x0E'; 15: '0x0F';
  16: '0x10'; 17: '0x11'; 18: '0x12'; 19: '0x13'; 20: '0x14'; 21: '0x15'; 22: '0x16'; 23: '0x17';
  24: '0x18'; 25: '0x19'; 26: '0x1A'; 27: '0x1B'; 28: '0x1C'; 29: '0x1D'; 30: '0x1E'; 31: '0x1F';
  32: '0x20'; 64: '0x40'; 96: '0x60'; 128: '0x80'; 255: '0xFF';
};

export type ArrayLengthToHex<Arr extends unknown[]> =
  Arr['length'] extends keyof LengthToHexMap
    ? LengthToHexMap[Arr['length']]
    : '0x00'; // Fallback for unsupported lengths
