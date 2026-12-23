// Hardware-free: the TCS3000 lock read (register F4) and its decoder.
import { TCS3000 } from '../dispenser/TCS3000';

// Fake serial port: records what is written and answers with `reply`.
function fakePort(reply: string) {
	const sent: string[] = [];
	const port: any = {
		pipe: (parser: any) => (port.parser = parser),
		write: async (buf: Buffer) => {
			sent.push(buf.toString('hex'));
			setImmediate(() => port.parser.emit('data', Buffer.from(reply, 'hex')));
			return true;
		},
	};
	return { port, sent };
}

const tcs = Object.create(TCS3000.prototype) as TCS3000;

describe('TCS3000 lock state (register F4)', () => {
	it('elockStatus sends the F4 read and decodes the reply end to end', async () => {
		const { port, sent } = fakePort('7e0001c7f4040011010127');
		const dispenser = new TCS3000(port, port, { dispenserType: 'TCS3000' } as any);
		expect(await dispenser.execute(dispenser.elockStatus, dispenser.processElockStatus)).toBe('LOCKED');
		expect(sent).toEqual(['7e010040f400d5']);
	});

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
