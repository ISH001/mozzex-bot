const fs = require('fs');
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
  AttachmentBuilder,
  REST,
  Routes
} = require('discord.js');
const config = require('../config');

const SERVICES_GUILD_ID = '1580523400374255616';
const logoPath = path.join(__dirname, '..', 'assets', 'server-logo.png');
const createLogo = () => new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

async function ensureRole(guild, name, color, hoist = false, permissions = []) {
  let role = guild.roles.cache.find(r => r.name.toLowerCase() === name.toLowerCase());
  if (!role) {
    role = await guild.roles.create({
      name,
      color,
      hoist,
      permissions,
      reason: 'Mozzex Services setup'
    });
  }
  return role;
}

async function ensureCategory(guild, name, position, permissionOverwrites = []) {
  let cat = guild.channels.cache.find(
    c => c.type === ChannelType.GuildCategory && c.name.toLowerCase().includes(name.replace(/[^\w\s]/g, '').trim().toLowerCase())
  );
  if (!cat) {
    cat = await guild.channels.create({
      name,
      type: ChannelType.GuildCategory,
      position,
      permissionOverwrites
    });
  } else {
    await cat.setName(name).catch(() => {});
    await cat.setPosition(position).catch(() => {});
    if (permissionOverwrites.length) await cat.permissionOverwrites.set(permissionOverwrites).catch(() => {});
  }
  return cat;
}

async function ensureTextChannel(guild, name, parent, position, permissionOverwrites, topic = '') {
  const key = name.split('・').pop().toLowerCase();
  let ch = guild.channels.cache.find(
    c => c.type === ChannelType.GuildText && c.name.toLowerCase().includes(key)
  );
  if (!ch) {
    ch = await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      parent: parent.id,
      position,
      topic,
      permissionOverwrites
    });
  } else {
    await ch.setName(name).catch(() => {});
    await ch.setParent(parent.id, { lockPermissions: false }).catch(() => {});
    await ch.setPosition(position).catch(() => {});
    if (topic) await ch.setTopic(topic).catch(() => {});
    if (permissionOverwrites) await ch.permissionOverwrites.set(permissionOverwrites).catch(() => {});
  }
  return ch;
}

async function wipeChannel(ch) {
  try {
    const msgs = await ch.messages.fetch({ limit: 50 });
    for (const [, m] of msgs) {
      await m.delete().catch(() => {});
    }
  } catch (e) {}
}

client.once('ready', async () => {
  console.log(`[Mozzex Services Setup] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(SERVICES_GUILD_ID);
  if (!guild) {
    console.error('Guild 1580523400374255616 not found!');
    process.exit(1);
  }

  // 1. Set Server Icon to same Mozzex logo
  try {
    await guild.setIcon(logoPath);
    console.log('✅ Server icon updated to Mozzex logo');
  } catch (e) {
    console.warn('Could not update server icon:', e.message);
  }

  // 2. Setup Roles
  const everyone = guild.roles.everyone;
  const founderRole = await ensureRole(guild, '👑 Founder', 0xFFFFFF, true, [PermissionFlagsBits.Administrator]);
  const adminRole = await ensureRole(guild, '🛡️ Admin', 0xD4D4D8, true, [PermissionFlagsBits.Administrator]);
  const staffRole = await ensureRole(guild, '⚙️ Staff', 0xA1A1AA, true, [
    PermissionFlagsBits.ManageMessages,
    PermissionFlagsBits.ManageChannels,
    PermissionFlagsBits.ModerateMembers
  ]);
  const clientRole = await ensureRole(guild, '💎 Verified Client', 0xE4E4E7, true);
  const memberRole = await ensureRole(guild, '⚡ Member', 0x71717A, false);
  console.log('✅ Roles configured:', [founderRole.name, adminRole.name, staffRole.name, clientRole.name, memberRole.name].join(', '));

  const readOnlyPerms = [
    {
      id: everyone.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AddReactions],
      deny: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.CreatePrivateThreads]
    },
    { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles] },
    { id: staffRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
    { id: adminRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
    { id: founderRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
  ];

  const publicChatPerms = [
    {
      id: everyone.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AddReactions],
      deny: [PermissionFlagsBits.MentionEveryone]
    },
    { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks] }
  ];

  const staffOnlyPerms = [
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
    { id: staffRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
    { id: adminRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
    { id: founderRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }
  ];

  // 3. Categories
  const catStart = await ensureCategory(guild, '🏛️ START HERE', 0);
  const catStore = await ensureCategory(guild, '🛒 MOZZEX STORE', 1);
  const catCommunity = await ensureCategory(guild, '💬 COMMUNITY & DESK', 2);
  const catTickets = await ensureCategory(guild, '🎫 TICKETS', 3);
  const catStaff = await ensureCategory(guild, '⚙️ STAFF HQ', 4, staffOnlyPerms);

  // Move existing #general into Community as #💬・general-chat
  const existingGeneral = guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.name === 'general');
  if (existingGeneral) {
    await existingGeneral.setName('💬・general-chat').catch(() => {});
    await existingGeneral.setParent(catCommunity.id, { lockPermissions: false }).catch(() => {});
  }

  // Delete empty default categories / voice channel clutter
  for (const [, ch] of guild.channels.cache) {
    if (ch.type === ChannelType.GuildVoice && ch.name === 'General') {
      await ch.delete('Clean server layout').catch(() => {});
    }
    if (ch.type === ChannelType.GuildCategory && (ch.name === 'Text Channels' || ch.name === 'Voice Channels')) {
      await ch.delete('Replaced by clean Mozzex categories').catch(() => {});
    }
  }

  // 4. Create / Organize Channels
  const chWelcome = await ensureTextChannel(guild, '👋・welcome', catStart, 0, readOnlyPerms, 'Welcome to Mozzex Services');
  const chAnnouncements = await ensureTextChannel(guild, '📢・announcements', catStart, 1, readOnlyPerms, 'Official Mozzex Services updates & drops');
  const chWebsite = await ensureTextChannel(guild, '🌐・official-website', catStart, 2, readOnlyPerms, 'Official Mozzex Services storefront');
  const chRules = await ensureTextChannel(guild, '📜・rules-and-terms', catStart, 3, readOnlyPerms, 'Terms of Service, Refill Guarantee & Safety');

  const chTiktok = await ensureTextChannel(guild, '📱・tiktok-boosts', catStore, 0, readOnlyPerms, 'TikTok Followers, Likes & Views');
  const chInstagram = await ensureTextChannel(guild, '📸・instagram-boosts', catStore, 1, readOnlyPerms, 'Instagram Followers, Likes & Reels Views');
  const chTwitter = await ensureTextChannel(guild, '𝕏・twitter-boosts', catStore, 2, readOnlyPerms, 'Twitter (X) Followers, Likes & Views');
  const chBundles = await ensureTextChannel(guild, '📦・bundles-and-deals', catStore, 3, readOnlyPerms, 'Creator & Viral Combo Packs');
  const chVouches = await ensureTextChannel(guild, '⭐・vouches-and-proof', catStore, 4, publicChatPerms, 'Customer reviews & verified order vouches');

  const chTicketPanel = await ensureTextChannel(guild, '🎫・order-ticket', catCommunity, 0, readOnlyPerms, 'Open an order or support ticket');
  const chGeneral = await ensureTextChannel(guild, '💬・general-chat', catCommunity, 1, publicChatPerms, 'General community chat');

  const chStaffChat = await ensureTextChannel(guild, '💬・staff-chat', catStaff, 0, staffOnlyPerms, 'Internal staff chat');
  const chModLogs = await ensureTextChannel(guild, '📝・mod-logs', catStaff, 1, staffOnlyPerms, 'Order & moderation logs');

  // 5. Publish Clean Single Embeds
  // #👋・welcome
  await wipeChannel(chWelcome);
  await chWelcome.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  WELCOME', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('⚡ WELCOME TO MOZZEX SERVICES')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(
          `Your trusted desk for fast, high-retention social growth across **TikTok**, **Instagram**, and **Twitter (X)** — Followers, Likes & Views.\n\n` +
          `**Quick Navigation:**\n` +
          `• **Terms & Refill Policy:** <#${chRules.id}>\n` +
          `• **Store Catalog:** <#${chTiktok.id}> • <#${chInstagram.id}> • <#${chTwitter.id}> • <#${chBundles.id}>\n` +
          `• **Place an Order:** <#${chTicketPanel.id}>\n` +
          `• **Community Chat:** <#${chGeneral.id}>`
        )
        .setFooter({ text: 'Mozzex Services  •  mozzex.zylgmart.com/services', iconURL: 'attachment://mozzex-logo.png' })
    ],
    files: [createLogo()]
  });

  // #📢・announcements
  await wipeChannel(chAnnouncements);
  await chAnnouncements.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  ANNOUNCEMENTS', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('📢 MOZZEX SERVICES IS OFFICIALLY LIVE')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(
          `Welcome to the official **Mozzex Services** social growth storefront, backed by the **Mozzex & Zylgmart** team (1,500+ community • Trustpilot verified).\n\n` +
          `• **Platforms Supported:** TikTok • Instagram • Twitter (X)\n` +
          `• **Services:** High-Retention Followers, Likes, Views & Viral Bundles\n` +
          `• **Zero Password Required:** Only your public @username or post link\n` +
          `• **Payment Methods:** Crypto (SOL, LTC, USDT, BTC — 0% Fee) or PayPal / Card (+10%)`
        )
        .setFooter({ text: 'Mozzex Services  •  Instant Delivery & 30-Day Refill', iconURL: 'attachment://mozzex-logo.png' })
        .setTimestamp()
    ],
    files: [createLogo()]
  });

  // #🌐・official-website
  await wipeChannel(chWebsite);
  await chWebsite.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  OFFICIAL STOREFRONT', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('🌐 MOZZEX SERVICES — OFFICIAL WEBSITE')
        .setURL('https://mozzex.zylgmart.com/services/')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(
          `Browse all TikTok, Instagram & Twitter (X) packages and creator bundles online.\n\n` +
          `🔗 **https://mozzex.zylgmart.com/services/**`
        )
        .setFooter({ text: 'Mozzex Services  •  Founded by Claxy & Mozzari', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setLabel('🌐 Open Storefront').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/services/'),
        new ButtonBuilder().setCustomId('order_bundle_ticket').setLabel('🎫 Open Order Ticket').setStyle(ButtonStyle.Success)
      )
    ],
    files: [createLogo()]
  });

  // #📜・rules-and-terms
  await wipeChannel(chRules);
  await chRules.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  TERMS & SAFETY', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('📜 SERVER RULES & TERMS OF SERVICE')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(`By ordering from **Mozzex Services**, you agree to the transparent terms below.`)
        .addFields(
          { name: '🔒 1. Zero Password Policy', value: 'We **NEVER** ask for your login or password. Only a public @username or post link is required.', inline: false },
          { name: '🌐 2. Public Account Requirement', value: 'Your profile/post must remain **Public** until delivery completes. Private accounts cannot receive boosts.', inline: false },
          { name: '♻️ 3. 30-Day Refill Guarantee', value: 'Eligible follower packages include a 30-day free refill if any natural drop occurs.', inline: false },
          { name: '⚖️ 4. Final Sales & Anti-Chargeback', value: 'Once delivery begins, digital service orders are final. Fraudulent chargebacks result in a permanent ban.', inline: false },
          { name: '🛡️ 5. Official Ticket Security', value: 'Staff will **NEVER** DM you first for payments. All orders happen strictly inside <#${chTicketPanel.id}> tickets.', inline: false }
        )
        .setFooter({ text: 'Mozzex Services  •  mozzex.zylgmart.com/services', iconURL: 'attachment://mozzex-logo.png' })
    ],
    files: [createLogo()]
  });

  // #📱・tiktok-boosts
  await wipeChannel(chTiktok);
  await chTiktok.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  TIKTOK GROWTH', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('📱 TIKTOK BOOSTS — FOLLOWERS, LIKES & VIEWS')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(`Instant start, high-retention delivery to boost FYP reach.\n-# Zero password needed • Keep profile public`)
        .addFields(
          { name: '👥 TikTok Followers', value: '`1,000` — **€4.99**\n`2,500` — **€10.99**\n`5,000` — **€19.99**\n`10,000` — **€36.99**', inline: true },
          { name: '❤️ TikTok Likes', value: '`1,000` — **€2.49**\n`5,000` — **€8.99**\n`10,000` — **€15.99**\n`25,000` — **€34.99**', inline: true },
          { name: '👁️ TikTok Views', value: '`10,000` — **€1.99**\n`50,000` — **€5.99**\n`100,000` — **€9.99**\n`500,000` — **€39.99**', inline: true }
        )
        .setFooter({ text: 'Mozzex Services  •  Click below to order TikTok boosts', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('order_tiktok_ticket').setLabel('📱 Order TikTok Boost').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setLabel('🌐 Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/services/#tiktok')
      )
    ],
    files: [createLogo()]
  });

  // #📸・instagram-boosts
  await wipeChannel(chInstagram);
  await chInstagram.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  INSTAGRAM GROWTH', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('📸 INSTAGRAM BOOSTS — FOLLOWERS, LIKES & REELS')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(`Clean, high-retention social proof with 30-day refill protection.\n-# Zero password needed • Keep profile public`)
        .addFields(
          { name: '👥 Instagram Followers', value: '`1,000` — **€3.99**\n`2,500` — **€8.99**\n`5,000` — **€16.99**\n`10,000` — **€29.99**', inline: true },
          { name: '❤️ Instagram Likes', value: '`1,000` — **€1.99**\n`5,000` — **€7.49**\n`10,000` — **€13.99**\n`25,000` — **€29.99**', inline: true },
          { name: '🎬 Reels / Post Views', value: '`10,000` — **€2.49**\n`50,000` — **€8.99**\n`100,000` — **€14.99**\n`500,000` — **€49.99**', inline: true }
        )
        .setFooter({ text: 'Mozzex Services  •  Click below to order Instagram boosts', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('order_instagram_ticket').setLabel('📸 Order Instagram Boost').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setLabel('🌐 Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/services/#instagram')
      )
    ],
    files: [createLogo()]
  });

  // #𝕏・twitter-boosts
  await wipeChannel(chTwitter);
  await chTwitter.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  TWITTER (X) GROWTH', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('𝕏 TWITTER (X) BOOSTS — FOLLOWERS, LIKES & VIEWS')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(`Built for Web3 projects, personal brands, and creators.\n-# Zero password needed • Keep account public`)
        .addFields(
          { name: '👥 X Followers', value: '`1,000` — **€6.99**\n`2,500` — **€15.99**\n`5,000` — **€29.99**\n`10,000` — **€54.99**', inline: true },
          { name: '❤️ X Post Likes', value: '`1,000` — **€3.49**\n`2,500` — **€7.99**\n`5,000` — **€14.99**\n`10,000` — **€26.99**', inline: true },
          { name: '👁️ X Views / Impressions', value: '`10,000` — **€2.49**\n`50,000` — **€9.99**\n`100,000` — **€17.99**\n`500,000` — **€69.99**', inline: true }
        )
        .setFooter({ text: 'Mozzex Services  •  Click below to order Twitter (X) boosts', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('order_twitter_ticket').setLabel('𝕏 Order Twitter Boost').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setLabel('🌐 Website').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/services/#twitter')
      )
    ],
    files: [createLogo()]
  });

  // #📦・bundles-and-deals
  await wipeChannel(chBundles);
  await chBundles.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  COMBO PACKAGES', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('📦 CREATOR & VIRAL COMBO BUNDLES')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(`Save up to **30%** with all-in-one follower, like & view bundles.`)
        .addFields(
          { name: '🥉 Viral Kickstart — €9.99', value: '`1,000` Followers + `1,000` Likes + `10,000` Views *(TikTok or IG)*', inline: false },
          { name: '🥈 Creator Growth — €24.99', value: '`5,000` Followers + `5,000` Likes + `50,000` Views *(Split across TikTok / IG / X)*', inline: false },
          { name: '🥇 Agency Authority — €49.99', value: '`10,000` Followers + `10,000` Likes + `150,000` Views + Priority Delivery', inline: false }
        )
        .setFooter({ text: 'Mozzex Services  •  Custom bulk quotes available in tickets', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('order_bundle_ticket').setLabel('📦 Order Bundle / Custom').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setLabel('🌐 View All Bundles').setStyle(ButtonStyle.Link).setURL('https://mozzex.zylgmart.com/services/#bundles')
      )
    ],
    files: [createLogo()]
  });

  // #⭐・vouches-and-proof
  await wipeChannel(chVouches);
  await chVouches.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  VERIFIED PROOF', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('⭐ VERIFIED CLIENT VOUCHES')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(
          `Completed an order with **Mozzex Services**? Leave a verified vouch right here using:\n` +
          `\`/vouch trader:@Founder rating:5/5 comment:Fast 5k TikTok followers!\`\n` +
          `-# Thank you for trusting Mozzex Services.`
        )
        .setFooter({ text: 'Mozzex Services  •  Verified Delivery Log', iconURL: 'attachment://mozzex-logo.png' })
    ],
    files: [createLogo()]
  });

  // #🎫・order-ticket (5 Interactive Buttons)
  await wipeChannel(chTicketPanel);
  await chTicketPanel.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setAuthor({ name: 'MOZZEX SERVICES  •  ORDER & SUPPORT DESK', iconURL: 'attachment://mozzex-logo.png' })
        .setTitle('🎫 OPEN AN ORDER OR SUPPORT TICKET')
        .setThumbnail('attachment://mozzex-logo.png')
        .setDescription(
          `Select a platform below to open a private order ticket. Staff will verify your link and launch delivery within minutes.\n` +
          `-# Crypto (0% Fee): SOL, LTC, USDT, BTC  •  PayPal / Card (+10%)`
        )
        .addFields(
          { name: '📱 TikTok Boosts', value: 'Followers • Likes • Views', inline: true },
          { name: '📸 Instagram Boosts', value: 'Followers • Likes • Reels Views', inline: true },
          { name: '𝕏 Twitter (X) Boosts', value: 'Followers • Likes • Views', inline: true }
        )
        .setFooter({ text: 'Mozzex Services  •  mozzex.zylgmart.com/services', iconURL: 'attachment://mozzex-logo.png' })
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('order_tiktok_ticket').setLabel('📱 TikTok Order').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('order_instagram_ticket').setLabel('📸 Instagram Order').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('order_twitter_ticket').setLabel('𝕏 Twitter Order').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('order_bundle_ticket').setLabel('📦 Bundle / Custom').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('open_support_ticket').setLabel('📩 Support').setStyle(ButtonStyle.Secondary)
      )
    ],
    files: [createLogo()]
  });

  // #💬・general-chat
  await wipeChannel(chGeneral);
  await chGeneral.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xE4E4E7)
        .setTitle('💬 MOZZEX SERVICES — COMMUNITY CHAT')
        .setDescription(`Welcome! Keep chat respectful, never share passwords, and use <#${chTicketPanel.id}> for all orders.`)
    ]
  });

  // 6. Deploy Slash Commands to MOZZEX SERVICES Guild
  const commands = [];
  const commandsPath = path.join(__dirname, '..', 'commands');
  for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
    const cmd = require(path.join(commandsPath, file));
    if ('data' in cmd && 'execute' in cmd) commands.push(cmd.data.toJSON());
  }
  const rest = new REST().setToken(config.token);
  await rest.put(Routes.applicationGuildCommands(config.clientId, SERVICES_GUILD_ID), { body: commands });
  console.log(`✅ Deployed ${commands.length} slash commands to MOZZEX SERVICES (${SERVICES_GUILD_ID})`);

  console.log('\n🎉 MOZZEX SERVICES SERVER SETUP 100% COMPLETE!');
  process.exit(0);
});

client.login(config.token);
