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

const logoPath = path.join(__dirname, '..', 'assets', 'server-logo.png');
const createLogo = () => new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });

async function wipeChannel(ch) {
  try {
    const msgs = await ch.messages.fetch({ limit: 50 });
    for (const [, m] of msgs) {
      await m.delete().catch(() => {});
    }
  } catch (e) {}
}

client.once('ready', async () => {
  console.log(`[Mozzex Reorg] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(config.guildId) || client.guilds.cache.first();
  if (!guild) {
    console.error('Guild not found');
    process.exit(1);
  }

  const everyone = guild.roles.everyone;
  const staffRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('STAFF') || r.name.toUpperCase().includes('SUPPORT'));
  const adminRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('ADMIN'));
  const founderRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('FOUNDER'));
  const premiumRole = guild.roles.cache.find(r => r.name.toUpperCase().includes('PREMIUM') || r.name.toUpperCase().includes('VIP'));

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

  const vipPerms = [
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
  ];
  if (premiumRole) vipPerms.push({ id: premiumRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages] });
  if (staffRole) vipPerms.push({ id: staffRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
  if (adminRole) vipPerms.push({ id: adminRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
  if (founderRole) vipPerms.push({ id: founderRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });

  // 1. Clean up redundant/orphan channels that have 0 user messages
  const orphanVouches = guild.channels.cache.get('1568538849821466634');
  if (orphanVouches) await orphanVouches.delete('Merged into #payouts-and-vouches').catch(() => {});

  const emptyPremiumChat = guild.channels.cache.get('1567578250106904626');
  if (emptyPremiumChat) await emptyPremiumChat.delete('Consolidated into VIP & Investor Lounge').catch(() => {});

  // 2. Locate Categories
  const catStart = guild.channels.cache.get('1570382678216278077'); // 🏛️ START HERE
  const catCapital = guild.channels.cache.get('1570382693538078751'); // 💰 MOZZEX CAPITAL
  const catCommunity = guild.channels.cache.get('1570382701196869642'); // 💬 COMMUNITY
  const catVip = guild.channels.cache.get('1570382723921608835'); // 👑 INVESTOR VIP
  const catTickets = guild.channels.cache.get('1572954767267860551'); // 🎫 TICKETS
  const catStaff = guild.channels.cache.get('1567578892175286363'); // ⚙️ STAFF HQ
  const catOldInfo = guild.channels.cache.get('1567537430159032411'); // 📌 INFORMATION
  const catOldMembers = guild.channels.cache.get('1567537512048500856'); // 👑 MEMBERS

  // Set Category Positions
  if (catStart) await catStart.setPosition(0).catch(() => {});
  if (catCapital) await catCapital.setPosition(1).catch(() => {});
  if (catCommunity) await catCommunity.setPosition(2).catch(() => {});
  if (catVip) {
    await catVip.setName('👑 VIP & INVESTOR LOUNGE').catch(() => {});
    await catVip.setPosition(3).catch(() => {});
  }
  if (catTickets) await catTickets.setPosition(4).catch(() => {});
  if (catStaff) await catStaff.setPosition(5).catch(() => {});

  // Move #server-rules into START HERE and #insider-broadcasts into VIP Lounge
  const chServerRules = guild.channels.cache.get('1567566433620201772');
  if (chServerRules && catStart) {
    await chServerRules.setParent(catStart.id, { lockPermissions: false }).catch(() => {});
  }
  const chInsider = guild.channels.cache.get('1567537527693381652');
  if (chInsider && catVip) {
    await chInsider.setParent(catVip.id, { lockPermissions: false }).catch(() => {});
    await chInsider.setName('📢・vip-alpha').catch(() => {});
    await chInsider.permissionOverwrites.set(vipPerms).catch(() => {});
  }

  // Delete now-empty old categories
  if (catOldInfo && catOldInfo.children.cache.size === 0) await catOldInfo.delete().catch(() => {});
  if (catOldMembers && catOldMembers.children.cache.size === 0) await catOldMembers.delete().catch(() => {});

  // 3. Ensure #🌐・official-website exists in START HERE
  let chWebsite = guild.channels.cache.find(c => c.name.includes('official-website'));
  if (!chWebsite && catStart) {
    chWebsite = await guild.channels.create({
      name: '🌐・official-website',
      type: ChannelType.GuildText,
      parent: catStart.id,
      permissionOverwrites: readOnlyPerms
    });
  }

  // 4. Ensure #📚・ebooks-library exists in MOZZEX CAPITAL
  let chBooks = guild.channels.cache.find(c => c.name.includes('ebooks-library'));
  if (!chBooks && catCapital) {
    chBooks = await guild.channels.create({
      name: '📚・ebooks-library',
      type: ChannelType.GuildText,
      parent: catCapital.id,
      permissionOverwrites: readOnlyPerms
    });
  }

  // Order channels cleanly inside START HERE
  const chWelcome = guild.channels.cache.get('1570382681152421919');
  const chAnnouncements = guild.channels.cache.get('1567537473268224080');
  const chRulesSafety = guild.channels.cache.get('1570382683387727924');
  if (chWelcome) await chWelcome.setPosition(0).catch(() => {});
  if (chWebsite) await chWebsite.setPosition(1).catch(() => {});
  if (chAnnouncements) await chAnnouncements.setPosition(2).catch(() => {});
  if (chRulesSafety) await chRulesSafety.setPosition(3).catch(() => {});
  if (chServerRules) await chServerRules.setPosition(4).catch(() => {});

  // Order channels cleanly inside MOZZEX CAPITAL
  const chPackages = guild.channels.cache.get('1570382696310509648');
  const chVipPass = guild.channels.cache.get('1570386357564739724');
  const chPayouts = guild.channels.cache.get('1570382698944667731');
  if (chPackages) await chPackages.setPosition(0).catch(() => {});
  if (chBooks) await chBooks.setPosition(1).catch(() => {});
  if (chVipPass) await chVipPass.setPosition(2).catch(() => {});
  if (chPayouts) await chPayouts.setPosition(3).catch(() => {});

  // Order channels cleanly inside COMMUNITY
  const chSupport = guild.channels.cache.get('1567566692626735144');
  const chGeneral = guild.channels.cache.get('1567537487637647380');
  if (chSupport) await chSupport.setPosition(0).catch(() => {});
  if (chGeneral) await chGeneral.setPosition(1).catch(() => {});

  // --- PUBLISH SINGLE CLEAN EMBEDS ---

  // A. #🌐・official-website
  if (chWebsite) {
    await wipeChannel(chWebsite);
    const webEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  OFFICIAL PORTAL', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('🌐 MOZZEX CAPITAL — OFFICIAL WEBSITE')
      .setURL('https://mozzex.zylgmart.com')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Institutional on-chain wealth, managed capital allocations, and our 3-book trading trilogy — founded by **Claxy** *(CEO of Zylgmart.com, 500+ Vouches)* & **Mozzari**.\n\n` +
        `**🔗 Direct Portal:** https://mozzex.zylgmart.com`
      )
      .addFields(
        { name: '💎 Managed Capital', value: 'Hands-free pools from **$10 – $1,000+** with a **50/50 split** and **30% stop-loss floor**.', inline: true },
        { name: '📚 Knowledge Vault', value: '3 proprietary trading e-books (**$20 each** or **$35 trilogy bundle**).', inline: true },
        { name: '👑 Lifetime VIP', value: 'All 3 books free + pro tool presets + 1-on-1 setup (**$50 one-time**).', inline: true }
      )
      .setFooter({ text: 'Mozzex Capital  •  mozzex.zylgmart.com', iconURL: 'attachment://mozzex-logo.png' });

    const webRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('🌐 Open Official Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/#invest'),
      new ButtonBuilder().setLabel('💎 View Packages').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/#packages'),
      new ButtonBuilder().setLabel('📚 E-Books Vault').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/ebooks/')
    );
    await chWebsite.send({ embeds: [webEmbed], components: [webRow], files: [createLogo()] });
    console.log('✅ Published #🌐・official-website');
  }

  // B. #💎・investment-packages (ONE SINGLE CLEAN EMBED)
  if (chPackages) {
    await wipeChannel(chPackages);
    const pkgEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  MANAGED TRADING DESK', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('💎 MANAGED INVESTMENT PACKAGES')
      .setURL('https://mozzex.zylgmart.com/#packages')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Zero experience required. Pick a tier, receive your **private live on-chain tracking link**, and let our desk trade for you. When the term ends, **100% of your principal is returned + 50% of net profits**.\n` +
        `-# Protected by a strict 30% hard stop-loss floor  •  At least 70% principal safeguarded`
      )
      .addFields(
        {
          name: '🥉 STARTER  •  $10 – $25',
          value: '**Term:** `24 – 48 Hours`\n**Split:** `50% You / 50% Desk`\n**Tracking:** Live On-Chain Link',
          inline: true
        },
        {
          name: '🥈 GROWTH  •  $30 – $75',
          value: '**Term:** `3 – 5 Days`\n**Split:** `50% You / 50% Desk`\n**Tracking:** Live On-Chain Link',
          inline: true
        },
        { name: '\u200B', value: '\u200B', inline: false },
        {
          name: '🥇 PRO  •  $100 – $250',
          value: '**Term:** `5 – 7 Days`\n**Split:** `50% You / 50% Desk`\n**Tracking:** Live On-Chain Link',
          inline: true
        },
        {
          name: '💎 ELITE WHALE  •  $500 – $1,000+',
          value: '**Term:** `7 – 14 Days`\n**Split:** `50% You / 50% Desk`\n**Tracking:** Live Link + 1-on-1 Desk',
          inline: true
        },
        { name: '\u200B', value: '\u200B', inline: false },
        {
          name: '📊 50/50 Profit Split Example',
          value: 'Deposit **$100** → Desk makes **+$50 Profit** → You receive **$125 Total Payout** *($100 Principal + $25 Profit)*.',
          inline: false
        },
        {
          name: '💳 Accepted Currencies (0% Deposit Fee)',
          value: '`SOL`  •  `LTC`  •  `USDT (TRC20/BEP20)`  •  `BTC`',
          inline: false
        }
      )
      .setFooter({ text: 'Mozzex Capital  •  mozzex.zylgmart.com', iconURL: 'attachment://mozzex-logo.png' });

    const pkgRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_invest_ticket').setLabel('🚀 Start Investment').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('buy_vip_ticket').setLabel('👑 Lifetime VIP ($50)').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setLabel('🌐 View on Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/#packages')
    );
    await chPackages.send({ embeds: [pkgEmbed], components: [pkgRow], files: [createLogo()] });
    console.log('✅ Published #💎・investment-packages (single embed)');
  }

  // C. #📚・ebooks-library (ONE SINGLE CLEAN EMBED)
  if (chBooks) {
    await wipeChannel(chBooks);
    const booksEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  KNOWLEDGE VAULT', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('📚 MOZZEX 3-BOOK MASTER TRILOGY')
      .setURL('https://mozzex.zylgmart.com/ebooks/')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Institutional memecoin playbooks written by **Claxy** & **Mozzari**. Instant high-res PDF + Notion access delivered inside your private ticket.\n` +
        `-# All 3 books are included FREE inside the $50 Lifetime VIP Pass`
      )
      .addFields(
        {
          name: '📘 Vol. 01 — The Degen Starter Blueprint  •  $20',
          value: 'Solana memecoin mechanics, secure wallet setups, gas/slippage tuning, and avoiding rookie mistakes.',
          inline: false
        },
        {
          name: '🛡️ Vol. 02 — The Anti-Scam & Rug Bible  •  $20',
          value: '60-second forensic checks to spot dev honeypots, bundled supply, wash trading, and wallet drainers.',
          inline: false
        },
        {
          name: '🎯 Vol. 03 — Wallet Tracking & Copy Trading  •  $20',
          value: 'How to find profitable insider wallets, filter out fake PnL traps, and mirror winning entries.',
          inline: false
        },
        {
          name: '📦 Complete Trilogy Bundle  •  $35 USD',
          value: 'Get all 3 books together and **save $25** — or grab **Lifetime VIP ($50)** to get all 3 books + tools + alpha calls.',
          inline: false
        }
      )
      .setFooter({ text: 'Mozzex Knowledge Vault  •  mozzex.zylgmart.com/ebooks', iconURL: 'attachment://mozzex-logo.png' });

    const booksRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('buy_books_ticket').setLabel('📚 Buy E-Books ($20 / $35)').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('buy_vip_ticket').setLabel('👑 Get All Free w/ VIP ($50)').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setLabel('🌐 Preview Books').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/ebooks/')
    );
    await chBooks.send({ embeds: [booksEmbed], components: [booksRow], files: [createLogo()] });
    console.log('✅ Published #📚・ebooks-library (single embed)');
  }

  // D. #👑・vip-lifetime-pass (ONE SINGLE CLEAN EMBED)
  if (chVipPass) {
    await wipeChannel(chVipPass);
    const vipEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  VIP ACADEMY', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('👑 MOZZEX LIFETIME VIP PASS — $50 USD')
      .setURL('https://mozzex.zylgmart.com/#vip')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Pay once, keep forever. Zero monthly subscriptions. Unlock our entire trading ecosystem, books, tool configurations, and private alpha calls.\n` +
        `-# Accepted: SOL, LTC, USDT, BTC (0% Fee)  •  Card / PayPal (+10%)`
      )
      .addFields(
        {
          name: '📚 Complete 3-Book Trilogy (Free)',
          value: 'Instant access to Vol. 1, Vol. 2, and Vol. 3 ($60 value included free).',
          inline: true
        },
        {
          name: '🛠️ Pro Trading Tool Presets',
          value: 'Photon, BullX & Axiom filters, anti-MEV configs, and private low-latency RPCs.',
          inline: true
        },
        { name: '\u200B', value: '\u200B', inline: false },
        {
          name: '🎯 Private VIP Alpha Channel',
          value: 'Real-time high-conviction calls in `#📢・vip-alpha` with entry MC, targets & stop-loss.',
          inline: true
        },
        {
          name: '🤝 1-on-1 Personal Setup',
          value: 'Step-by-step walkthrough with founders to configure your terminals and live trackers.',
          inline: true
        }
      )
      .setFooter({ text: 'Mozzex VIP  •  One-Time $50 Payment  •  mozzex.zylgmart.com', iconURL: 'attachment://mozzex-logo.png' });

    const vipRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('buy_vip_ticket').setLabel('👑 Buy Lifetime VIP ($50)').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('open_support_ticket').setLabel('❓ Ask a Question').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setLabel('🌐 View on Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/#vip')
    );
    await chVipPass.send({ embeds: [vipEmbed], components: [vipRow], files: [createLogo()] });
    console.log('✅ Published #👑・vip-lifetime-pass (single embed)');
  }

  // E. #🎫・support-desk (ONE SINGLE CLEAN EMBED)
  if (chSupport) {
    await wipeChannel(chSupport);
    const supportEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  CLIENT & SUPPORT DESK', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('🏛️ OFFICIAL INVESTMENT & SUPPORT DESK')
      .setURL('https://mozzex.zylgmart.com')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `Run directly by founders **Claxy** & **Mozzari**. Click a button below to open a private, encrypted ticket with our team.\n` +
        `-# Average response under 15 minutes  •  Crypto (0% Fee): SOL, LTC, USDT, BTC`
      )
      .addFields(
        {
          name: '🚀 Managed Investment ($10 – $1,000+)',
          value: '50/50 profit split • 100% principal returned • Live on-chain tracking link.',
          inline: true
        },
        {
          name: '📚 E-Books Trilogy ($20 / $35)',
          value: 'Instant PDF + Notion delivery for Vol. 1, 2, 3 or the full bundle.',
          inline: true
        },
        { name: '\u200B', value: '\u200B', inline: false },
        {
          name: '👑 Lifetime VIP Pass ($50)',
          value: 'All 3 books free + Photon/BullX/Axiom presets + 1-on-1 setup + Alpha.',
          inline: true
        },
        {
          name: '📩 General Support',
          value: 'Questions about deposits, wallet setups, or account inquiries.',
          inline: true
        }
      )
      .setFooter({ text: 'Mozzex Capital  •  mozzex.zylgmart.com', iconURL: 'attachment://mozzex-logo.png' });

    const supportRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_invest_ticket').setLabel('🚀 Start Investment').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('buy_books_ticket').setLabel('📚 Buy E-Books').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('buy_vip_ticket').setLabel('👑 Lifetime VIP ($50)').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('open_support_ticket').setLabel('📩 Support').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setLabel('🌐 Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com')
    );
    await chSupport.send({ embeds: [supportEmbed], components: [supportRow], files: [createLogo()] });
    console.log('✅ Published #🎫・support-desk (single embed)');
  }

  // F. #📜・rules-and-safety (ONE SINGLE CLEAN EMBED)
  if (chRulesSafety) {
    await wipeChannel(chRulesSafety);
    const rulesEmbed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: 'MOZZEX CAPITAL  •  SAFETY CHARTER', iconURL: 'attachment://mozzex-logo.png' })
      .setTitle('📜 RULES, CAPITAL PROTECTION & TERMS')
      .setURL('https://mozzex.zylgmart.com/#terms')
      .setThumbnail('attachment://mozzex-logo.png')
      .setDescription(
        `By participating in Mozzex Capital, allocating funds, or purchasing digital products, you agree to these transparent terms.\n` +
        `-# Full legal terms available at mozzex.zylgmart.com`
      )
      .addFields(
        {
          name: '⚠️ 1. No Profit Guarantees',
          value: 'Crypto markets are volatile. We never promise guaranteed returns — we guarantee strict risk management and 100% live on-chain transparency.',
          inline: false
        },
        {
          name: '🛡️ 2. 30% Hard Stop-Loss Floor',
          value: 'Losses are cut at a maximum **30% drawdown**, ensuring at least **70% of your principal** is always protected.',
          inline: false
        },
        {
          name: '💰 3. Client Cashout Control',
          value: 'When trades are in profit, **you choose** to cash out immediately (100% principal + 50% profit) or let the position run.',
          inline: false
        },
        {
          name: '⚖️ 4. Tickets & Anti-Chargeback Policy',
          value: 'All transactions are final. Any disputes must be resolved inside `#🎫・support-desk`. Fraudulent chargebacks result in a permanent ban.',
          inline: false
        },
        {
          name: '🔒 5. Official Desk Security',
          value: 'Staff will **NEVER** DM you first or ask for seed phrases. Official deals happen strictly inside private ticket channels.',
          inline: false
        }
      )
      .setFooter({ text: 'Mozzex Capital  •  Founded by Claxy & Mozzari', iconURL: 'attachment://mozzex-logo.png' });

    const rulesRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('🌐 Read Full Terms on Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/#terms')
    );
    await chRulesSafety.send({ embeds: [rulesEmbed], components: [rulesRow], files: [createLogo()] });
    console.log('✅ Published #📜・rules-and-safety (single embed)');
  }

  console.log('\n🎉 SERVER REORGANIZED & ALL SINGLE-EMBED POSTS LIVE!');
  process.exit(0);
});

client.login(config.token);
