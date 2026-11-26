const isColor = process.stdout.isTTY && !process.env.NO_COLOR;

const code = (open, close = 0) =>
  isColor ? (text) => `\x1b[${open}m${text}\x1b[${close}m` : (text) => text;

export const tone = {
  sage: code(32, 39),
  muted: code(90, 39),
  cream: code(37, 39),
  amber: code(33, 39),
  rose: code(31, 39),
  cyan: code(36, 39),
  bold: code(1, 22),
};

export function header(subtitle = 'Tea Party Workspace Steward') {
  console.log('');
  console.log(
    `  ${tone.sage('◆')} ${tone.bold('Ivy')} ${tone.muted(`— ${subtitle}`)}`,
  );
  console.log('');
}

export function say(message) {
  console.log(`  ${tone.muted('·')} ${message}`);
}

export function ok(label, detail = '') {
  const suffix = detail ? ` ${tone.muted(detail)}` : '';
  console.log(`  ${tone.sage('✓')} ${label}${suffix}`);
}

export function warn(label, detail = '') {
  const suffix = detail ? ` ${tone.muted(detail)}` : '';
  console.log(`  ${tone.amber('!')} ${label}${suffix}`);
}

export function fail(label, detail = '') {
  const suffix = detail ? ` ${tone.muted(detail)}` : '';
  console.error(`  ${tone.rose('✗')} ${label}${suffix}`);
}

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const visibleLen = (str) => String(str ?? '').replace(ANSI_RE, '').length;
const padVisible = (str, width) =>
  String(str ?? '') + ' '.repeat(Math.max(0, width - visibleLen(str)));

export function table(headers, rows) {
  const widths = headers.map((h, col) =>
    Math.max(visibleLen(h), ...rows.map((r) => visibleLen(r[col]))),
  );

  const line = (cols, formatter = (v) => v) =>
    `  ${cols
      .map((val, i) => formatter(padVisible(val, widths[i])))
      .join('   ')}`;

  console.log(line(headers, (v) => tone.bold(tone.muted(v))));
  console.log(
    `  ${widths.map((w) => tone.muted('─'.repeat(w))).join('   ')}`,
  );
  for (const row of rows) {
    console.log(line(row));
  }
}
