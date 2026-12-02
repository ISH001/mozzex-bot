const { Client, GatewayIntentBits, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const path = require('path');
const config = require('../config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.once('ready', async () => {
  console.log(`Updating #rules-and-safety as ${client.user.tag}...`);
  const guild = client.guilds.cache.get(config.guildId) || client.guilds.cache.first();
  if (!guild) {
    console.error('Guild not found');
    process.exit(1);
  }

  const rulesChannel = guild.channels.cache.find(c => c.name.includes('rules-and-safety'));
  if (!rulesChannel) {
    console.error('#rules-and-safety channel not found');
    process.exit(1);
  }

  // Purge old messages
  try {
    const msgs = await rulesChannel.messages.fetch({ limit: 20 });
    for (const [, m] of msgs) {
      await m.delete().catch(() => {});
    }
  } catch (e) {}

  const logoPath = path.join(__dirname, '../assets/server-logo.png');
  const logo = new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });

  const embed = new EmbedBuilder()
    .setColor(0xC0C0C0) // Platinum Silver
    .setAuthor({ name: 'MOZZEX CAPITAL • SECURITY & TRADING CHARTER', iconURL: 'attachment://mozzex-logo.png' })
    .setTitle('📜 RULES, CAPITAL PROTECTION & SAFETY CHARTER')
    .setThumbnail('attachment://mozzex-logo.png')
    .setDescription(
      `Welcome to **Mozzex Capital**. By participating in our community, allocating capital, or purchasing digital guides, you agree to our transparent risk and safety guidelines.\n` +
      `-# Founded by Claxy & Mozzari • Capital Defense First`
    );

  const rulesCard = new EmbedBuilder()
    .setColor(0x2B2D31) // Dark Obsidian
    .setDescription(
      `### ⚠️ 1. No Profit Guarantees (Honest Trading Truth)\n` +
      `Anyone promising "guaranteed returns" in crypto is scamming. Cryptocurrency and memecoin markets are volatile and high-risk. We do NOT guarantee profits; we guarantee **ruthless algorithmic risk mitigation, 24/7 on-chain monitoring, and 100% live on-chain transparency**.\n\n` +
      `### 🛡️ 2. The 30% Hard Stop-Loss Guardrail\n` +
      `When trading alone, emotion causes 99% of traders to blow their entire account (-100%). At Mozzex Capital, **we cut losses at a maximum 30% drawdown**. Even in worst-case conditions, at least **70% of your principal is protected and returned**.\n\n` +
      `### 💰 3. Client Cashout Choice in Profit\n` +
      `When our desk trades enter profit (+25%, +50%, +100%+), **you decide**: cash out immediately to lock in your payout (100% principal + 50% profit split), or let the position ride for bigger multipliers.\n\n` +
      `### ⚖️ 4. Mandatory Ticket Resolution & Anti-Chargeback Policy\n` +
      `All inquiries, issues, or disputes must be handled directly via \`#🎫・support-desk\` tickets. All blockchain transactions are final. Filing fraudulent fiat chargebacks results in permanent blacklisting.\n\n` +
      `### 🔒 5. Official Desk Security\n` +
      `Staff will **NEVER** DM you first offering "special deals" or asking for seed phrases. All official transactions happen strictly inside private Discord ticket channels.`
    )
    .setFooter({
      text: 'Mozzex Capital • Capital Defense First • Founded by Claxy & Mozzari',
      iconURL: 'attachment://mozzex-logo.png'
    })
    .setTimestamp();

  await rulesChannel.send({ embeds: [embed, rulesCard], files: [logo] });
  console.log('✅ Updated #rules-and-safety successfully!');
  process.exit(0);
});

client.login(config.token);
