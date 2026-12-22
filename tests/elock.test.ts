// Hardware-free: the e-lock decoders and the shared BaseDispenser.processStatusMappingRaw.
import { TCS3000 } from '../dispenser/TCS3000';
import { Tokhiem } from '../dispenser/Tokhiem';

const tcs = Object.create(TCS3000.prototype) as TCS3000;
const tokheim = Object.create(Tokhiem.prototype) as Tokhiem;

describe('TCS3000.processElockStatus (register F4)', () => {
	it('reads 0101 as LOCKED and 0000 as UNLOCKED (replies from 48669, 22 Dec 2026)', () => {
		expect(tcs.processElockStatus('7e0001c7f4040011010127')).toBe('LOCKED');
		expect(tcs.processElockStatus('7e0001c7f40400110000bd')).toBe('UNLOCKED');
	});

	it('returns UNKNOWN for another value, another register or a short reply', () => {
		expect(tcs.processElockStatus('7e0001c7f40400110201bd')).toBe('UNKNOWN');
		expect(tcs.processElockStatus('7e0001c7f50400110101bd')).toBe('UNKNOWN');
		expect(tcs.processElockStatus('7e0001a7f4020011aa')).toBe('UNKNOWN');
	});
});

describe('Tokhiem.processElockStatus (unchanged after the helper moved to BaseDispenser)', () => {
	it('maps one digit per lock part', () => {
		expect(tokheim.processElockStatus('10101')).toEqual({
			Position: 'Locked',
			Tank1Cup: 'Unlocked',
			Tank1Handle: 'Locked',
			Tank2Cup: 'Unlocked',
			Tank2Handle: 'Locked',
		});
	});
});
