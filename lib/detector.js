/**
 * BeforeYouPost - Simple anger/regret detection for message text.
 * Uses keywords, caps ratio, and punctuation heuristics (no external API).
 */

(function (global) {
  'use strict';

  const ANGRY_REGRET_WORDS = [
    'hate', 'stupid', 'idiot', 'dumb', 'moron', 'shut up', 'stfu', 'kill yourself',
    'kys', 'die', 'worst', 'terrible', 'awful', 'suck', 'pathetic', 'loser',
    'worthless', 'useless', 'ridiculous', 'absurd', 'disgusting', 'garbage',
    'trash', 'cancel', 'cancelled', 'fuck', 'fucking', 'damn', 'hell', 'ass',
    'screw you', 'screw this', 'piss off', 'pissed', 'angry', 'mad', 'furious',
    'rage', 'raging', 'livid', 'can\'t stand', 'cannot stand', 'so sick of',
    'sick of', 'tired of', 'done with', 'unfollow', 'block', 'blocked', 'report',
    'reported', 'regret', 'regretting', 'shouldn\'t have', 'shouldnt have',
    'take it back', 'delete this', 'ignore this', 'never mind', 'nm', 'nvm'
  ];

  const PHRASE_PATTERNS = [
    /\b(i )?hate (you|this|it|them|everyone)\b/i,
    /\byou('re| are) (so )?(stupid|dumb|an idiot|wrong)\b/i,
    /\b(i'?m|im) (so )?(done|out|leaving)\b/i,
    /\b(i )?don'?t care\b/i,
    /\bwhatever(\.|!)*\s*$/i,
    /\bgo (to )?hell\b/i,
    /\b(i )?wish (i )?(hadn'?t|never)\b/i,
    /\b(i )?should (have )?never (said|posted|sent)\b/i,
    /\b(i )?might (regret|delete) (this|later)\b/i,
    /\b(i )?probably (shouldn'?t|should not) (say|post)\b/i,
    /\b(i )?know (i )?(will )?regret (this|it)\b/i,
    /(^|\s)(wtf|wth|omg|smh|ffs)(\s|$|[.!?])/i,
    /\bunfriend\b/i,
    /\bdefriend\b/i
  ];

  const MAX_CAPS_RATIO = 0.5;   // >50% caps = likely shouting
  const MIN_LENGTH = 10;        // ignore very short messages
  const EXCLAMATION_THRESHOLD = 3; // multiple !!! = emphasis/anger

  function normalize(text) {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\s+/g, ' ').trim();
  }

  function getCapsRatio(text) {
    const letters = text.replace(/[^a-zA-Z]/g, '');
    if (letters.length < 5) return 0;
    const upper = (letters.match(/[A-Z]/g) || []).length;
    return upper / letters.length;
  }

  function countExclamations(text) {
    return (text.match(/!+/g) || []).length;
  }

  function getWordListScore(text) {
    const lower = text.toLowerCase();
    let score = 0;
    for (const word of ANGRY_REGRET_WORDS) {
      if (lower.includes(word)) score += 1;
    }
    return score;
  }

  function getPhraseScore(text) {
    let score = 0;
    for (const re of PHRASE_PATTERNS) {
      if (re.test(text)) score += 1;
    }
    return score;
  }

  /**
   * Analyzes text for signs of anger or regret.
   * @param {string} text - The message/post text
   * @returns {{ shouldWarn: boolean, reasons: string[], score: number }}
   */
  function analyze(text) {
    const normalized = normalize(text);
    const reasons = [];
    let score = 0;

    if (normalized.length < MIN_LENGTH) {
      return { shouldWarn: false, reasons: [], score: 0 };
    }

    const wordScore = getWordListScore(normalized);
    if (wordScore > 0) {
      score += wordScore;
      reasons.push('Contains strong or emotional language');
    }

    const phraseScore = getPhraseScore(normalized);
    if (phraseScore > 0) {
      score += phraseScore;
      reasons.push('Contains phrases that often lead to regret');
    }

    const capsRatio = getCapsRatio(normalized);
    if (capsRatio >= MAX_CAPS_RATIO) {
      score += 2;
      reasons.push('Mostly in CAPS (can feel like shouting)');
    }

    const exclamations = countExclamations(normalized);
    if (exclamations >= EXCLAMATION_THRESHOLD) {
      score += 1;
      reasons.push('Heavy use of exclamation marks');
    }

    const shouldWarn = score >= 2 || (reasons.length >= 1 && score >= 1);

    return {
      shouldWarn,
      reasons: [...new Set(reasons)],
      score
    };
  }

  global.BeforeYouPost = global.BeforeYouPost || {};
  global.BeforeYouPost.detector = { analyze };
})(typeof window !== 'undefined' ? window : this);
