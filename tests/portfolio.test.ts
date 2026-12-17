import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyConsultantIntent,
  computeWorkflowProgress,
  CONTACT_INFO,
  getFallbackConsultantReply,
} from '../lib/consultant-fallback';

test('workflow progress computes step percentage and completion cleanly', () => {
  assert.deepEqual(computeWorkflowProgress(0, 6, false), {
    stepIndex: 0,
    totalSteps: 6,
    percent: 0,
    completed: false,
  });

  assert.deepEqual(computeWorkflowProgress(3, 6, false), {
    stepIndex: 3,
    totalSteps: 6,
    percent: 50,
    completed: false,
  });

  assert.deepEqual(computeWorkflowProgress(6, 6, true), {
    stepIndex: 6,
    totalSteps: 6,
    percent: 100,
    completed: true,
  });

  assert.deepEqual(computeWorkflowProgress(99, 6, false), {
    stepIndex: 6,
    totalSteps: 6,
    percent: 100,
    completed: false,
  });
});

test('consultant intent classifier routes key business questions accurately', () => {
  assert.equal(classifyConsultantIntent('Can you automate WhatsApp?'), 'whatsapp');
  assert.equal(classifyConsultantIntent('How does n8n work?'), 'n8n');
  assert.equal(classifyConsultantIntent('Can AI reply to my customers?'), 'support');
  assert.equal(classifyConsultantIntent('How much does this cost?'), 'pricing');
  assert.equal(classifyConsultantIntent('I want to hire you.'), 'hire');
});

test('pricing fallback never invents fixed prices and asks about project requirements', () => {
  const result = getFallbackConsultantReply('What is your pricing?');
  assert.equal(result.mode, 'fallback');
  assert.equal(result.intent, 'pricing');
  assert.match(result.reply, /depends on/i);
  assert.doesNotMatch(result.reply, /\$\d+/);
  assert.match(result.reply, new RegExp(CONTACT_INFO.email));
});

test('hire and whatsapp fallbacks include real contact channels', () => {
  const hireResult = getFallbackConsultantReply('I want to hire you.');
  assert.ok(hireResult.reply.includes(CONTACT_INFO.whatsapp));
  assert.ok(hireResult.reply.includes(CONTACT_INFO.phone));
  assert.ok(hireResult.reply.includes(CONTACT_INFO.email));

  const waResult = getFallbackConsultantReply('Can you automate WhatsApp?');
  assert.match(waResult.reply, /WhatsApp Business API/i);
  assert.ok(waResult.reply.includes(CONTACT_INFO.whatsapp));
});
