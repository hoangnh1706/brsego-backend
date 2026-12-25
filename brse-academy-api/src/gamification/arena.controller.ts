import {
  Controller,
  UseGuards,
  Request,
  Post,
  Get,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GamificationService } from './gamification.service';
import { randomInt } from 'node:crypto';
import { bank } from './questions';
type Session = {
  level: string;
  players: string[];
  points: number[];
  start: number;
  order: number[];
  answered: number[];
  last: number[];
  bot: boolean;
};
type Actor = { user: { userId: string } };
function mix<T>(list: T[]) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
@Controller('arena')
@UseGuards(JwtAuthGuard)
export class ArenaController {
  constructor(private readonly stats: GamificationService) {}
  private games = new Map<string, Session>();
  @Post('join')
  join(@Request() req: Actor, @Body() body: { level: string; solo?: boolean }) {
    const id = req.user.userId,
      level = body.level,
      now = Date.now();
    if (!/^N[1-5]$/.test(level)) throw new BadRequestException();
    for (const [key, g] of this.games)
      if (now - g.start > 100000) this.games.delete(key);
    const current = this.games.get(id);
    if (current && current.players.length === 2 && now - current.start < 50000)
      return this.state(req);
    this.games.delete(id);
    const waiting =
      !body.solo &&
      Array.from(this.games.values()).find(
        (g) =>
          g.level === level &&
          g.players.length === 1 &&
          now - g.last[0] < 4000 &&
          now - g.start < 10000,
      );
    if (waiting) {
      waiting.players.push(id);
      waiting.start = now + 1800;
      waiting.last[1] = now;
      this.games.set(id, waiting);
    } else {
      const order = mix(
        bank.map((_, i) => i).filter((i) => bank[i][0] === level),
      ).slice(0, 5);
      this.games.set(id, {
        players: body.solo ? [id, 'bot'] : [id],
        level,
        bot: !!body.solo,
        start: now + (body.solo ? 1000 : 0),
        order,
        points: [0, 0],
        last: [now, now],
        answered: [-1, -1],
      });
    }
    return this.state(req);
  }
  @Get('state')
  state(@Request() req: Actor) {
    const id = req.user.userId,
      g = this.games.get(id),
      now = Date.now();
    if (!g) return { status: 'missing' };
    const side = g.players.indexOf(id);
    g.last[side] = now;
    if (g.players.length === 1) {
      if (now - g.start < 10000) return { status: 'waiting' };
      g.players.push('bot');
      g.bot = true;
      g.start = now + 1000;
    }
    const elapsed = now - g.start,
      idx = Math.floor(elapsed / 10000);
    if (g.bot) {
      for (
        let i = g.answered[1] + 1;
        i < 5 && elapsed >= i * 10000 + 5300;
        i++
      ) {
        g.answered[1] = i;
        if (randomInt(10) < 7) g.points[1] += 14;
      }
    }
    const score = { me: g.points[side], rival: g.points[1 - side], bot: g.bot };
    if (idx < 0) return { ...score, status: 'ready' };
    if (idx >= 5) return { ...score, status: 'finished' };
    const row = bank[g.order[idx]],
      choices = g.order
        .filter((_, i) => i !== (idx + 1) % 5)
        .map((k) => bank[k][2])
        .sort();
    return {
      ...score,
      status: 'play',
      idx,
      question: row[1],
      choices,
      left: 10 - Math.floor((elapsed % 10000) / 1000),
      correct: g.answered[side] === idx ? row[2] : undefined,
    };
  }
  @Post('answer')
  async answer(
    @Request() req: Actor,
    @Body() data: { idx: number; value: string },
  ) {
    const id = req.user.userId,
      g = this.games.get(id);
    if (!g || g.players.length < 2) throw new BadRequestException();
    const side = g.players.indexOf(id),
      elapsed = Date.now() - g.start,
      idx = Math.floor(elapsed / 10000);
    if (idx === data.idx && idx >= 0 && idx < 5 && g.answered[side] < idx) {
      g.answered[side] = idx;
      if (bank[g.order[idx]][2] === data.value) {
        g.points[side] += 20 - Math.floor((elapsed % 10000) / 1000);
        await this.stats.addXp(id, 2);
      }
    }
    return this.state(req);
  }
  @Post('leave')
  leave(@Request() req: Actor) {
    this.games.delete(req.user.userId);
    return { ok: true };
  }
}
