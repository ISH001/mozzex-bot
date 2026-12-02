const path = require('path');
const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder
} = require('discord.js');
const config = require('../config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

const logoPath = path.join(__dirname, '..', 'assets', 'MOZZEX Trading Community Icon.png');
const createLogo = () => new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });

client.once('ready', async () => {
  console.log(`[Mobile & VIP Update] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get('1564915473114730566') || client.guilds.cache.first();
  if (!guild) {
    console.error('MOZZEX server not found!');
    process.exit(1);
  }

  const everyone = guild.roles.everyone;
  const staffRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('STAFF') || r.name.toUpperCase().includes('SUPPORT'));
  const adminRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('ADMIN'));
  const founderRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('FOUNDER'));
  const premiumRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('PREMIUM'));

  const readOnlyPerms = [
    {
      id: everyone.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AddReactions],
      deny: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.CreatePrivateThreads]
    }
  ];
  if (staffRole) readOnlyPerms.push({ id: staffRole.id, allow: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.ViewChannel] });
  if (adminRole) readOnlyPerms.push({ id: adminRole.id, allow: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.ViewChannel] });
  if (founderRole) readOnlyPerms.push({ id: founderRole.id, allow: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.ViewChannel] });

  // Find or create category for MOZZEX CAPITAL
  let catCapital = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name.includes('MOZZEX CAPITAL'));
  if (!catCapital) {
    catCapital = await guild.channels.create({
      name: '💰 MOZZEX CAPITAL',
      type: ChannelType.GuildCategory,
      position: 1
    });
  }

  // 1. Ensure #investment-packages exists
  let chPackages = guild.channels.cache.find(c => c.name.includes('investment-package'));
  if (!chPackages) {
    chPackages = await guild.channels.create({
      name: '💎・investment-packages',
      type: ChannelType.GuildText,
      parent: catCapital.id,
      permissionOverwrites: readOnlyPerms
    });
  }

  // 2. Ensure #vip-lifetime-pass exists
  let chVip = guild.channels.cache.find(c => c.name.includes('vip-lifetime') || c.name.includes('lifetime-vip'));
  if (!chVip) {
    chVip = await guild.channels.create({
      name: '👑・vip-lifetime-pass',
      type: ChannelType.GuildText,
      parent: catCapital.id,
      permissionOverwrites: readOnlyPerms
    });
    console.log('Created #vip-lifetime-pass');
  }

  // 3. Ensure #support-desk exists
  const chSupport = guild.channels.cache.find(c => c.name.includes('support-desk'));

  async function wipeChannel(ch) {
    try {
      const msgs = await ch.messages.fetch({ limit: 50 });
      if (msgs.size > 0) {
        await ch.bulkDelete(msgs, true).catch(async () => {
          for (const [, m] of msgs) await m.delete().catch(() => {});
        });
      }
    } catch (e) {}
  }

  // --- PART 1: POST CLEAN, SEPARATED #investment-packages ---
  console.log('Posting cleanly separated #investment-packages...');
  await wipeChannel(chPackages);

  const pkgHeaderEmbed = new EmbedBuilder()
    .setColor(0xC0C0C0) // Platinum Silver
    .setAuthor({ name: 'MOZZEX MANAGED CAPITAL', iconURL: 'attachment://mozzex-logo.png' })
    .setTitle('💎 INVESTMENT PACKAGES & 50/50 PROFIT SYSTEM')
    .setThumbnail('attachment://mozzex-logo.png')
    .setDescription(
      `### Hands-Free On-Chain Wealth\n` +
      `You don't need to know charts, timing, or technical trading.\n\n` +
      `**1.** Choose an allocation tier and duration below.\n` +
      `**2.** We set up your **private on-chain wallet & live tracker** and trade on your behalf.\n` +
      `**3.** When the term ends, **100% of your principal is returned + 50% of net profits**.\n` +
      `-# Strict 30% Hard Stop-Loss Guardrail • At least 70% principal always protected`
    );

  const tierStarter = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🥉 STARTER TIER — \`$10 to $25\`\n` +
      `**Duration:** \`24 – 48 Hours\`  •  **Split:** \`50% You / 50% Mozzex\`\n` +
      `**Tracking:** Dedicated Live On-Chain Link\n` +
      `-# Ideal for testing the desk with starter capital`
    );

  const tierGrowth = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🥈 GROWTH TIER — \`$30 to $75\`\n` +
      `**Duration:** \`3 – 5 Days\`  •  **Split:** \`50% You / 50% Mozzex\`\n` +
      `**Tracking:** Dedicated Live On-Chain Link\n` +
      `-# Steady compounding across vetted setups`
    );

  const tierPro = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🥇 PRO TIER — \`$100 to $250\`\n` +
      `**Duration:** \`5 – 7 Days\`  •  **Split:** \`50% You / 50% Mozzex\`\n` +
      `**Tracking:** Dedicated Live On-Chain Link\n` +
      `-# Multi-token allocation with active profit capture`
    );

  const tierWhale = new EmbedBuilder()
    .setColor(0xC0C0C0)
    .setDescription(
      `### 💎 ELITE WHALE — \`$500 to $1,000+\`\n` +
      `**Duration:** \`7 – 14 Days\`  •  **Split:** \`50% You / 50% Mozzex\`\n` +
      `**Tracking:** Live On-Chain Link + Direct 1-on-1 Desk Updates\n` +
      `-# Institutional-tier execution with private RPC allocation`
    );

  const pkgDetailsEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 📱 100% Live On-Chain Transparency\n` +
      `Your capital never disappears into a mystery pool. **You receive a private live tracking link** to watch every buy, sell, balance, and profit tick in real time 24/7.\n\n` +
      `### 💡 Simple 50/50 Math Example\n` +
      `• **You Deposit:** \`$100 USD\`\n` +
      `• **Desk Generates:** \`+$50 USD Profit\`\n` +
      `• **Profit Split:** \`$25 You\` / \`$25 Mozzex\`\n` +
      `• **Total Payout to You:** **\`$125 USD\`** *($100 Principal + $25 Profit)*\n\n` +
      `### 💳 Accepted Currencies *(0% Deposit Fee)*\n` +
      `\`SOL\` • \`LTC\` • \`USDT (TRC20/BEP20)\` • \`BTC\``
    )
    .setFooter({ text: 'Mozzex Capital • Transparent On-Chain Wealth', iconURL: 'attachment://mozzex-logo.png' })
    .setTimestamp();

  const pkgRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('open_invest_ticket')
      .setLabel('🚀 Start Investment / Open Ticket')
      .setStyle(ButtonStyle.Success)
      .setEmoji('💎'),
    new ButtonBuilder()
      .setCustomId('buy_vip_ticket')
      .setLabel('👑 Buy Lifetime VIP ($50)')
      .setStyle(ButtonStyle.Primary)
      .setEmoji('📚')
  );

  await chPackages.send({
    embeds: [pkgHeaderEmbed, tierStarter, tierGrowth, tierPro, tierWhale],
    files: [createLogo()]
  });
  await chPackages.send({
    embeds: [pkgDetailsEmbed],
    components: [pkgRow]
  });
  console.log('✅ Posted cleanly separated #investment-packages');

  // --- PART 2: POST CLEAN, SEPARATED #vip-lifetime-pass ---
  console.log('Posting cleanly separated #vip-lifetime-pass...');
  await wipeChannel(chVip);

  const vipHeaderEmbed = new EmbedBuilder()
    .setColor(0xC0C0C0) // Platinum Silver
    .setAuthor({ name: 'MOZZEX VIP ACADEMY', iconURL: 'attachment://mozzex-logo.png' })
    .setTitle('👑 MOZZEX VIP LIFETIME PASS — $50 USD')
    .setThumbnail('attachment://mozzex-logo.png')
    .setDescription(
      `### Master Memecoin Trading Yourself — For Life\n` +
      `One-time payment of **$50 USD** (no monthly subscriptions ever). Unlock our complete library of trading e-books, pro tool setups, step-by-step guidance, and insider alpha signals.`
    );

  const vipBooksEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 📚 1. Complete 3-Book Knowledge Library *(Included Free)*\n` +
      `• **Vol. 1 — The Degen Starter Blueprint:** Solana memecoin mechanics, wallet setups, and avoiding rookie mistakes.\n` +
      `• **Vol. 2 — The Anti-Scam & Rug Bible:** Forensic checks to spot honeypots, wash trading, and drainers in 60 seconds.\n` +
      `• **Vol. 3 — Wallet Tracking & Copy Trading:** How to track profitable insider wallets and copy trade live setups.`
    );

  const vipToolsEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🛠️ 2. Professional Trading Tools Suite\n` +
      `• **Photon & BullX Presets:** Pre-tuned gas fees, anti-MEV protection, and sub-second auto-snipe settings.\n` +
      `• **Axiom & DexScreener Filters:** Private filters to eliminate 99% of dead micro-caps instantly.\n` +
      `• **Private Low-Latency RPCs:** High-speed endpoints so your transactions don't fail during congestion.`
    );

  const vipAlphaEmbed = new EmbedBuilder()
    .setColor(0x2B2D31)
    .setDescription(
      `### 🎯 3. VIP Alpha Calls & 1-on-1 Setup\n` +
      `• **Private \`#👑・vip-alpha\` Channel:** High-conviction calls with entry Market Cap, targets, and stop losses.\n` +
      `• **1-on-1 Walkthrough:** We personally walk you through configuring your terminals, wallets, and live trackers from day one.\n\n` +
      `### 💳 Lifetime Price: \`$50 USD\` *(One-Time)*\n` +
      `Accepted: \`SOL\` • \`LTC\` • \`USDT\` • \`BTC\`\n` +
      `-# No recurring fees • Lifetime access to all future updates`
    )
    .setFooter({ text: 'Mozzex VIP • Knowledge, Tools & Alpha For Life', iconURL: 'attachment://mozzex-logo.png' })
    .setTimestamp();

  const vipRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_vip_ticket')
      .setLabel('👑 Get Lifetime VIP Pass ($50)')
      .setStyle(ButtonStyle.Success)
      .setEmoji('💎'),
    new ButtonBuilder()
      .setCustomId('open_support_ticket')
      .setLabel('❓ Have Questions? Ask Here')
      .setStyle(ButtonStyle.Secondary)
      .setEmoji('💬')
  );

  await chVip.send({
    embeds: [vipHeaderEmbed, vipBooksEmbed, vipToolsEmbed, vipAlphaEmbed],
    components: [vipRow],
    files: [createLogo()]
  });
  console.log('✅ Posted cleanly separated #vip-lifetime-pass');

  // --- PART 3: KEEP #support-desk CLEAN & SYNCED ---
  if (chSupport) {
    console.log('Updating #support-desk...');
    await wipeChannel(chSupport);

    const supportHeader = new EmbedBuilder()
      .setColor(0xC0C0C0)
      .setAuthor({ name: 'MOZZEX CAPITAL • OFFICIAL DESK', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('🏛️ OFFICIAL INVESTMENT & SUPPORT DESK')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Welcome to the **Mozzex Capital Client & Support Desk**, run directly by founders **Claxy** & **Mozzari**.\n` +
        `-# Select an option below to open a private, encrypted ticket with our team.`
      );

    const supportInvest = new EmbedBuilder()
      .setColor(0x2B2D31)
      .setDescription(
        `### 🚀 1. Managed Investment Allocation\n` +
        `> Hands-free capital pools from **$10 to $1,000+** with a **50/50 profit split**.\n` +
        `• **Durations:** \`24h – 48h\` • \`3 – 5 Days\` • \`7 – 14 Days\`\n` +
        `• **Payout:** 100% Principal Returned + 50% Net Profit\n` +
        `• **Tracking:** Dedicated private live on-chain tracking link\n` +
        `-# Protected by our strict 30% hard stop-loss floor`
      );

    const supportBooksVip = new EmbedBuilder()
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

    const supportPayment = new EmbedBuilder()
      .setColor(0xC0C0C0)
      .setDescription(
        `### 💳 Accepted Payment Methods\n` +
        `**Crypto (0% Fee):** \`SOL\` • \`LTC\` • \`USDT\` • \`BTC\`\n` +
        `**Fiat (+10% Fee):** PayPal • Credit / Debit Cards • Apple Pay`
      )
      .setFooter({ text: 'Mozzex Capital • Click a button below to open your private ticket', iconURL: 'attachment://mozzex-logo.png' })
      .setTimestamp();

    const supportRow = new ActionRowBuilder().addComponents(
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

    await chSupport.send({ embeds: [supportHeader, supportInvest, supportBooksVip, supportPayment], components: [supportRow], files: [createLogo()] });
    console.log('✅ Updated #support-desk');
  }

  console.log('\n🎉 ALL UPDATES DEPLOYED FLAWLESSLY FOR MOBILE & VIP!');
  process.exit(0);
});

client.login(config.token).catch(err => {
  console.error('Failed to login:', err);
  process.exit(1);
});
