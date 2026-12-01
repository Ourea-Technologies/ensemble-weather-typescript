// The data sources, their licences and the notices to carry. Redistribute
// Ourea output with each response's attribution.credit.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea();
// Every data source, its licence and its required notices (an open route: no credentials).
const registry = await ourea.getAttribution();

for (const provider of registry.providers) {
  console.log(`${provider.name}: ${provider.licence} (${provider.licenceUrl})`);
  console.log(`  credit: ${provider.credit}`);
  for (const notice of provider.notices) console.log(`  notice: ${notice}`);
  console.log(`  sources: ${provider.sources.map((s) => s.id).join(', ')}`);
}
