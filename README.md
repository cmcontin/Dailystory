# Dailystory

Created by **Vermili0n** · Private development build

**Dailystory** is a progression planner for Global MapleStory players on Heroic worlds. It helps players answer three questions about their sixth-job HEXA skills.

- When can I reach a target skill level?
- What level could I reach by a date I choose?
- When could I max the skill?

## Why Dailystory?

Plan HEXA upgrades around bossing and weekly activities without assuming hours of farming. The current release prioritizes HEXA. Other progression systems are possible future additions.

## Getting started

1. Open **Characters**, add a character and choose **Shadower, Kanna, Ren, BowMaster, Hero or Paladin**. Each character has its own roster entry, even if several share a class.
2. Set your current Sol Erda and fragment balances. Edit skill levels and targets on **Overview**.
3. In **Weekly activities**, enable the 5,000-monster quest for the character receiving it and select an Epic Dungeon. Adjust rewards as needed. Mark each week complete or skipped.
4. Use **Add income** to record event rewards, grinding drops or other dated income. Future entries affect projections on the selected date. Use **Income history** to correct entries.
5. Choose a projection date. After spending materials in game, update both the skill level and inventory.

6. Confirming a ranking lookup automatically downloads one PNG with the current saved skill levels. Manual entry and searches alone do not trigger downloads. The image excludes your account details and income history.

The header shows time remaining to daily reset, Wednesday event reset and Thursday boss reset (all at 00:00 UTC). Individual event schedules may vary. The activity planner uses separate calendar windows.

## Reading the forecast

Each Overview row assumes you spend all available resources on that skill. Those dates are independent scenarios. **Class plan** spends a single budget in the order supplied by the owner, so earlier upgrades can delay later milestones.

Planned rewards affect projections. Only completed activities and dated income through today count toward the current balance. Weeks start Sunday UTC in this build, with planned rewards on Thursday. A dash means the model found no date within 20 years.

These estimates use pooled resources. They do not enforce storage caps, skill prerequisites or account-wide reward limits across characters. Check reward settings after game updates. Skill costs are based on the [MapleStory Wiki HEXA Matrix tables](https://maplestorywiki.net/w/Hexa_Matrix).

## Class plans

Players can add, move or remove milestones for a character. **Restore default** returns to the latest owner plan without changing recorded progress. Each class has one bossing recommendation.

Owner settings include class availability, emoji and symbol icons, skill costs by node group and default dungeon rewards. Updated dungeon defaults apply when a dungeon is selected again.

The owner can publish a CSV from **Characters** in **Owner view**. Choose the class before uploading. Each row gives a skill name and target level. Use the in-app list of accepted names. This example demonstrates the format only.

```csv
skill,level
Origin,10
Mastery I,15
```

Publishing replaces the shared plan for that class. Player view hides management controls and uses the same character records. A class without a published plan shows a waiting message.

## Development

Use Node.js 22.13 or later. From the repository root run `npm ci`, then `npm run dev`. Run `npm run build` for a production build.

- `public/leaf.js` contains the interface, cost tables and projection logic.
- `docs/stat-values.js` contains the stat value calculator, its class bonus table and its link skill table. It is only in the GitHub Pages edition. Class bonuses come from MapleStory Wiki skill pages and need checking after balance patches.
- `app/save` and `app/plans` handle account saves and shared plans.
- `db` and `drizzle` contain the Cloudflare D1 schema and migrations.

Guest progress stays in browser storage. Hosted account features require trusted Sites identity headers and a migrated D1 binding named `DB`. The current backend uses D1. Supabase migration and automatic deployment from GitHub are not configured.

Google, Discord and email login are planned. The repository remains private while in development. A future public release is under consideration.

This is an unofficial community project unaffiliated with Nexon.


## HEXA skill library

The read-only library covers 53 class pages from [MapleStory Wiki](https://maplestorywiki.net/w/Category:HEXA_Skills), independently of which classes are enabled for tracking. The snapshot includes regional content. Names and remote icon links are grouped by node. Images load from the wiki, with fallback symbols. Game artwork belongs to its respective rights holders.

Refresh with `python3 scripts/hexa_catalog.py /tmp/dailystory-wiki` using Python 3.10+, curl and a fresh cache directory. Review missing groups, page structure changes and GMS eligibility before publishing. This snapshot has TBA Mastery III and IV for Erel Light and Sia Astelle. Existing tracker slots use the first skill in each group. Additional nodes are reference-only.
