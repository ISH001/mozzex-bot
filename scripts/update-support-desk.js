const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const path = require('path');
const config = require('../config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.once('ready', async () => {
  console.log(`Updating #support-desk as ${client.user.tag}...`);
  const guild = client.guilds.cache.get(config.guildId) || client.guilds.cache.first();
  if (!guild) {
    console.error('Guild not found');
    process.exit(1);
  }

  const supportChannel = guild.channels.cache.find(c => c.name.includes('support-desk'));
  if (!supportChannel) {
    console.error('#support-desk channel not found');
    process.exit(1);
  }

  // Purge old messages
  try {
    const msgs = await supportChannel.messages.fetch({ limit: 20 });
    for (const [, m] of msgs) {
      await m.delete().catch(() => {});
    }
  } catch (e) {}

  const logoPath = path.join(__dirname, '../assets/MOZZEX Trading Community Icon.png');
  const logo = new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });

  const headerEmbed = new EmbedBuilder()
    .setColor(0xC0C0C0) // Platinum Silver
    .setAuthor({ name: 'MOZZEX CAPITAL • OFFICIAL DESK', iconURL: 'attachment://mozzex-logo.png' })
    .setTitle('🏛️ OFFICIAL INVESTMENT & SUPPORT DESK')
    .setThumbnail('attachment://mozzex-logo.png')
    .setDescription(
      `Welcome to the **Mozzex Capital Client & Support Desk**, run directly by founders **Claxy** & **Mozzari**.\n` +
      `-# Select an option below to open a private, encrypted ticket with our team.`
    );

  const investEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🚀 1. Managed Investment Allocation\n` +
      `> Hands-free capital pools from **$10 to $1,000+** with a **50/50 profit split**.\n` +
      `• **Durations:** \`24h – 48h\` • \`3 – 5 Days\` • \`7 – 14 Days\`\n` +
      `• **Payout:** 100% Principal Returned + 50% Net Profit\n` +
      `• **Tracking:** Dedicated private live on-chain tracking link\n` +
      `-# Protected by our strict 30% hard stop-loss floor`
    );

  const booksVipEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 📚 2. Mozzex E-Books & Knowledge Library\n` +
      `• **Vol. 1:** The Degen Starter Blueprint — \`$20\`\n` +
      `• **Vol. 2:** The Anti-Scam & Rug Bible — \`$20\`\n` +
      `• **Vol. 3:** Wallet Tracking & Copy Trading — \`$20\`\n` +
      `• **Complete 3-Book Trilogy Bundle:** **\`$35 USD\`** *(Save $25)*\n\n` +
      `### 👑 3. Lifetime VIP Membership — \`$50 USD\`\n` +
      `• **ALL 3 E-BOOKS INCLUDED FREE**\n` +
      `• High-speed Photon / BullX / Axiom presets & private RPCs\n` +
      `• 1-on-1 personal setup walkthrough + VIP Alpha Calls\n` +
      `-# One-time payment • No monthly subscriptions`
    );

  const paymentEmbed = new EmbedBuilder()
    .setColor(0xC0C0C0)
    .setDescription(
      `### 💳 Accepted Payment Methods\n` +
      `**Crypto (0% Fee):** \`SOL\` • \`LTC\` • \`USDT\` • \`BTC\`\n` +
      `**Fiat (+10% Fee):** PayPal • Credit / Debit Cards • Apple Pay`
    )
    .setFooter({
      text: 'Mozzex Capital • Click a button below to open your private ticket',
      iconURL: 'attachment://mozzex-logo.png'
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('open_invest_ticket')
      .setLabel('🚀 Deposit / Start Investment')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('buy_books_ticket')
      .setLabel('📚 Buy E-Books ($20 / $35)')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('buy_vip_ticket')
      .setLabel('👑 Buy Lifetime VIP ($50)')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('open_support_ticket')
      .setLabel('📩 General Support')
      .setStyle(ButtonStyle.Secondary)
  );

  await supportChannel.send({ embeds: [headerEmbed, investEmbed, booksVipEmbed, paymentEmbed], components: [row], files: [logo] });
  console.log('✅ Updated #support-desk successfully!');
  process.exit(0);
});

client.login(config.token);
