import { toNames } from '../lib/fs-utils.mjs';
import { say } from '../lib/ui.mjs';
import { makeCellar } from './cellar.mjs';
import { makeKettleExpress } from './kettle-express.mjs';
import { makeKettleNest } from './kettle-nest.mjs';
import { makeLedger } from './ledger.mjs';
import { makeParlorFeature } from './parlor.mjs';

export function makeModule(root, rawName, opts = {}) {
  const { kebab } = toNames(rawName);

  makeLedger(root, kebab, opts);
  makeCellar(root, kebab, opts);
  makeKettleNest(root, kebab, opts);
  makeKettleExpress(root, kebab, opts);
  makeParlorFeature(root, kebab, opts);

  console.log('');
  say(
    opts.dryRun
      ? `Dry run complete for "${kebab}". No files were touched.`
      : `"${kebab}" has been prepared. Run "pnpm build && pnpm cellar:push" when ready.`,
  );
}
