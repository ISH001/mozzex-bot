const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, PermissionFlagsBits, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const config = require('../config');

const GUILD_ID = '1580523400374255616';
const TICKET_CHANNEL_ID = '1580574682044960879';
const ICONS_DIR = path.join(__dirname, '..', 'assets', 'brand-icons');
const MOZZEX_LOGO = path.join(__dirname, '..', 'assets', 'server-logo.png');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const storeChannels = [
  {
    match: 'tiktok-boosts',
    webhookName: 'MZ | TIKTOK',
    emojiKey: 'TikTok',
    color: 0xFE2C55,
    title: 'TIKTOK GROWTH BOOSTS',
    line3: 'Enjoy high-retention TikTok followers, likes & FYP views.',
    prices: [
      '**Followers:** `€2.99 / 1,000`',
      '**Likes:** `€2.99 / 1,000`',
      '**Views:** `€2.49 / 1,000`'
    ]
  },
  {
    match: 'instagram-boosts',
    webhookName: 'MZ | INSTAGRAM',
    emojiKey: 'Instagram',
    color: 0xE1306C,
    title: 'INSTAGRAM GROWTH BOOSTS',
    line3: 'Enjoy high-retention Instagram followers, likes & Reels views.',
    prices: [
      '**Followers:** `€3.99 / 1,000`',
      '**Likes:** `€2.99 / 1,000`',
      '**Views:** `€2.99 / 1,000`'
    ]
  },
  {
    match: 'twitter-boosts',
    webhookName: 'MZ | TWITTER (X)',
    emojiKey: 'TwitterX',
    color: 0xE4E4E7,
    title: 'TWITTER (X) GROWTH BOOSTS',
    line3: 'Enjoy real-looking X followers, post likes & viral views.',
    prices: [
      '**Followers:** `€4.99 / 1,000`',
      '**Likes:** `€3.99 / 1,000`',
      '**Views:** `€2.99 / 1,000`'
    ]
  },
  {
    match: 'youtube-boosts',
    webhookName: 'MZ | YOUTUBE',
    emojiKey: 'YouTube',
    color: 0xFF0000,
    title: 'YOUTUBE GROWTH SERVICES',
    line3: 'Enjoy UHQ YouTube subscribers, video views, Shorts & likes.',
    prices: [
      '**Subscribers:** `€4.99 / 1,000`',
      '**Views:** `€3.99 / 1,000`',
      '**Likes:** `€2.99 / 1,000`'
    ]
  },
  {
    match: 'telegram-boosts',
    webhookName: 'MZ | TELEGRAM',
    emojiKey: 'Telegram',
    color: 0x26A5E4,
    title: 'TELEGRAM GROWTH SERVICES',
    line3: 'Enjoy fast Telegram channel members, post views & likes.',
    prices: [
      '**Members:** `€4.99 / 1,000`',
      '**Views:** `€3.99 / 1,000`',
      '**Likes / Reactions:** `€3.99 / 1,000`'
    ]
  },
  {
    match: 'twitch-boosts',
    webhookName: 'MZ | TWITCH',
    emojiKey: 'Twitch',
    color: 0x9146FF,
    title: 'TWITCH GROWTH SERVICES',
    line3: 'Enjoy fast Twitch followers & stable live stream viewers.',
    prices: [
      '**Followers:** `€4.99 / 1,000`',
      '**Live Viewers:** `€3.99 / 100 (1 hr)`'
    ]
  },
  {
    match: 'facebook-boosts',
    webhookName: 'MZ | FACEBOOK',
    emojiKey: 'Facebook',
    color: 0x1877F2,
    title: 'FACEBOOK GROWTH SERVICES',
    line3: 'Enjoy high-retention Facebook followers, likes, views & group members.',
    prices: [
      '**Followers:** `€3.99 / 1,000`',
      '**Views:** `€2.99 / 1,000`',
      '**Likes:** `€2.99 / 1,000`',
      '**Members:** `€3.99 / 1,000`'
    ]
  },
  {
    match: 'threads-boosts',
    webhookName: 'MZ | THREADS',
    emojiKey: 'Threads',
    color: 0xFFFFFF,
    title: 'THREADS GROWTH SERVICES',
    line3: 'Enjoy high-retention Threads followers, likes & shares.',
    prices: [
      '**Followers:** `€4.99 / 1,000`',
      '**Likes:** `€3.99 / 1,000`',
      '**Shares / Reposts:** `€3.99 / 1,000`'
    ]
  },
  {
    match: 'snapchat-boosts',
    webhookName: 'MZ | SNAPCHAT',
    emojiKey: 'Snapchat',
    color: 0xFFFC00,
    title: 'SNAPCHAT GROWTH SERVICES',
    line3: 'Enjoy fast Snapchat subs, Story/Spotlight views & likes.',
    prices: [
      '**Subs / Followers:** `€4.99 / 1,000`',
      '**Views:** `€2.99 / 1,000`',
      '**Likes:** `€2.99 / 1,000`'
    ]
  },
  {
    match: 'reddit-boosts',
    webhookName: 'MZ | REDDIT',
    emojiKey: 'Reddit',
    color: 0xFF4500,
    title: 'REDDIT GROWTH SERVICES',
    line3: 'Enjoy safe Reddit subreddit members, followers & post upvotes.',
    prices: [
      '**Subreddit Members:** `€19.99 / 1,000`',
      '**Profile Followers:** `€19.99 / 1,000`',
      '**Post / Comment Upvotes:** `€7.99 / 100`'
    ]
  },
  {
    match: 'linkedin-boosts',
    webhookName: 'MZ | LINKEDIN',
    emojiKey: 'LinkedIn',
    color: 0x0A66C2,
    title: 'LINKEDIN B2B GROWTH',
    line3: 'Enjoy premium LinkedIn company/profile followers, likes & shares.',
    prices: [
      '**Company Page Followers:** `€27.99 / 1,000`',
      '**Profile Followers:** `€27.99 / 1,000`',
      '**Post Likes / Reactions:** `€17.99 / 1,000`',
      '**Post Shares / Reposts:** `€17.99 / 1,000`'
    ]
  },
  {
    match: 'website-traffic',
    webhookName: 'MZ | WEB TRAFFIC',
    emojiKey: null,
    emojiFallback: '🌐',
    color: 0xE4E4E7,
    title: 'WEBSITE TRAFFIC SERVICES',
    line3: 'Enjoy real trackable worldwide, geo-targeted & SEO web visitors.',
    prices: [
      '**Worldwide Traffic (Standard):** `€6.99 / 1,000`',
      '**Geo-Targeted Traffic (US / UK / EU):** `€8.99 / 1,000`',
      '**Search Engine Traffic (SEO Keyword):** `€11.99 / 1,000`'
    ]
  },
  {
    match: 'spotify-boosts',
    webhookName: 'MZ | SPOTIFY',
    emojiKey: 'Spotify',
    color: 0x1DB954,
    title: 'SPOTIFY GROWTH SERVICES',
    line3: 'Enjoy safe Spotify plays, followers, saves & monthly listeners.',
    prices: [
      '**Track / Album Plays (Worldwide):** `€8.99 / 1,000`',
      '**Artist Followers:** `€9.99 / 1,000`',
      '**Playlist Followers:** `€8.99 / 1,000`',
      '**Track Saves:** `€8.99 / 1,000`',
      '**Monthly Listeners:** `€12.99 / 1,000`'
    ]
  },
  {
    match: 'discord-accounts',
    webhookName: 'MZ | DISCORD ACCOUNTS',
    emojiKey: 'Discord',
    color: 0x5865F2,
    title: 'DISCORD AGED ACCOUNTS',
    line3: 'Enjoy full-access aged Discord accounts (Email:Pass:Token).',
    prices: [
      '**2024–2025 Aged Account:** `€3.99`',
      '**2022–2023 Aged Account:** `€5.99`',
      '**2020–2021 Aged Account:** `€9.99`',
      '**2018–2019 Aged Account:** `€14.99`',
      '**2017 Aged Account:** `€22.99`',
      '**2016 Aged Account:** `€34.99`'
    ]
  },
  {
    match: 'bundles-and-deals',
    webhookName: 'MZ | BUNDLES',
    emojiKey: null,
    emojiFallback: '📦',
    color: 0xE4E4E7,
    title: 'CREATOR & VIRAL BUNDLES',
    line3: 'Enjoy discounted all-in-one follower, like & view bundles.',
    prices: [
      '**Viral Kickstart:** `€9.99` *(1K Followers + 1K Likes + 10K Views)*',
      '**Creator Growth:** `€24.99` *(5K Followers + 5K Likes + 50K Views)*',
      '**Agency Authority:** `€49.99` *(10K Followers + 10K Likes + 150K Views)*'
    ]
  }
];

client.once('ready', async () => {
  console.log(`[Zylgmart Style] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(GUILD_ID);
  if (!guild) process.exit(1);

  // Ensure @everyone has UseExternalEmojis so webhooks always render custom emojis cleanly
  try {
    const everyone = guild.roles.everyone;
    if (!everyone.permissions.has(PermissionFlagsBits.UseExternalEmojis)) {
      await everyone.setPermissions(everyone.permissions.add(PermissionFlagsBits.UseExternalEmojis));
    }
  } catch (e) {}

  await guild.emojis.fetch();
  const emojiMap = {};
  const allIconKeys = [
    'TikTok', 'Instagram', 'TwitterX', 'YouTube', 'Telegram', 'Twitch',
    'Facebook', 'Threads', 'Snapchat', 'Reddit', 'LinkedIn', 'Spotify',
    'Discord', 'CheckBlack', 'LTC', 'PayPal'
  ];

  for (const key of allIconKeys) {
    let existing = guild.emojis.cache.find(e => e.name === key);
    const filePath = path.join(ICONS_DIR, `${key}.png`);
    if (!existing && fs.existsSync(filePath)) {
      try {
        existing = await guild.emojis.create({ attachment: filePath, name: key });
        console.log(`✅ Created emoji :${key}: -> <:${existing.name}:${existing.id}>`);
      } catch (e) {
        console.warn(`⚠️ Failed emoji ${key}:`, e.message);
      }
    }
    if (existing) {
      emojiMap[key] = `<:${existing.name}:${existing.id}>`;
    }
  }

  const chk = emojiMap['CheckBlack'] || '✅';
  const ltc = emojiMap['LTC'] || '🪙';
  const pp = emojiMap['PayPal'] || '💳';

  for (const item of storeChannels) {
    const ch = guild.channels.cache.find(c => c.name.includes(item.match));
    if (!ch) continue;

    const oldMsgs = await ch.messages.fetch({ limit: 15 });
    for (const [, m] of oldMsgs) await m.delete().catch(() => {});

    const iconStr = item.emojiKey && emojiMap[item.emojiKey] ? emojiMap[item.emojiKey] : (item.emojiFallback || '💎');
    const thumbFile = item.emojiKey && fs.existsSync(path.join(ICONS_DIR, `${item.emojiKey}.png`))
      ? path.join(ICONS_DIR, `${item.emojiKey}.png`)
      : MOZZEX_LOGO;
    const thumbName = item.emojiKey ? `${item.emojiKey}.png` : 'mozzex-logo.png';

    const desc =
      `## ${iconStr}  **${item.title}**  ${iconStr}\n` +
      `\`-\` Fast Delivery Guaranteed ${chk}\n` +
      `\`-\` Warranty & Refill Included ${chk}\n` +
      `\`-\` ${item.line3} ${chk}\n` +
      `\`-\` Accepting LTC ${ltc} , PayPal ${pp} and Card 💳\n\n` +
      `### 💲 **PRICING**\n` +
      item.prices.map(p => `> ${p}`).join('\n') +
      `\n> *Need custom amounts or bulk? Open a ticket!*\n\n` +
      `**To Buy:** <#${TICKET_CHANNEL_ID}>`;

    const embed = new EmbedBuilder()
      .setColor(item.color)
      .setDescription(desc)
      .setThumbnail(`attachment://${thumbName}`)
      .setFooter({ text: '©Mozzex Services. All Rights Reserved.\nT&C Apply*' });

    try {
      const hooks = await ch.fetchWebhooks();
      let hook = hooks.find(h => h.name === item.webhookName);
      if (!hook) {
        hook = await ch.createWebhook({ name: item.webhookName, avatar: MOZZEX_LOGO });
      }
      await hook.send({
        username: item.webhookName,
        embeds: [embed],
        files: [new AttachmentBuilder(thumbFile, { name: thumbName })]
      });
      console.log(`✅ Updated #${ch.name} (${iconStr})`);
    } catch (err) {
      await ch.send({
        embeds: [embed],
        files: [new AttachmentBuilder(thumbFile, { name: thumbName })]
      });
      console.log(`✅ Updated #${ch.name} via bot`);
    }
  }

  console.log('\n🎉 ALL CHANNELS UPDATED WITH EXACT PRICES, ZYLGMART BULLETS & WORKING EMOJIS!');
  process.exit(0);
});

client.login(config.token);
