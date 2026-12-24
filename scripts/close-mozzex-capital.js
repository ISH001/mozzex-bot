const path = require('path');
const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  AttachmentBuilder
} = require('discord.js');
const config = require('../config');

const TARGET_GUILD_ID = '1564915473114730566';
const logoPath = path.join(__dirname, '..', 'assets', 'server-logo.png');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', async () => {
  console.log(`[Close Server] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(TARGET_GUILD_ID);
  if (!guild) {
    console.error(`Guild ${TARGET_GUILD_ID} not found!`);
    process.exit(1);
  }

  console.log(`Target Guild: ${guild.name} (${guild.id})`);

  // 1. Create the single remaining read-only notice channel
  const noticeChannel = await guild.channels.create({
    name: '📢・closed',
    type: ChannelType.GuildText,
    topic: 'Mozzex Capital is closed. You may leave this server.',
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
        deny: [
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.AddReactions,
          PermissionFlagsBits.CreatePublicThreads,
          PermissionFlagsBits.CreatePrivateThreads
        ]
      },
      {
        id: client.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles]
      }
    ]
  });
  console.log(`Created notice channel: ${noticeChannel.name} (${noticeChannel.id})`);

  // 2. If Community features are enabled, reassign system/rules/updates channels so old ones can be deleted
  try {
    await guild.edit({
      rulesChannel: guild.rulesChannelId ? noticeChannel.id : null,
      publicUpdatesChannel: guild.publicUpdatesChannelId ? noticeChannel.id : null,
      systemChannel: noticeChannel.id
    });
  } catch (e) {
    console.warn('Guild edit warning (non-fatal):', e.message);
  }

  // 3. Delete all other channels and categories
  const channels = [...guild.channels.cache.values()];
  // Delete non-categories first, then categories
  const nonCats = channels.filter(c => c.id !== noticeChannel.id && c.type !== ChannelType.GuildCategory);
  const cats = channels.filter(c => c.id !== noticeChannel.id && c.type === ChannelType.GuildCategory);

  for (const ch of nonCats) {
    await ch.delete('Server closed').then(() => console.log(`Deleted channel: ${ch.name}`)).catch(e => console.warn(`Could not delete ${ch.name}:`, e.message));
  }
  for (const cat of cats) {
    await cat.delete('Server closed').then(() => console.log(`Deleted category: ${cat.name}`)).catch(e => console.warn(`Could not delete ${cat.name}:`, e.message));
  }

  // 4. Post the closing notice
  const logo = new AttachmentBuilder(logoPath, { name: 'mozzex-logo.png' });
  const embed = new EmbedBuilder()
    .setColor(0xE4E4E7)
    .setAuthor({ name: 'MOZZEX CAPITAL  •  OFFICIAL NOTICE', iconURL: 'attachment://mozzex-logo.png' })
    .setTitle('🔒 MOZZEX CAPITAL IS CLOSED')
    .setThumbnail('attachment://mozzex-logo.png')
    .setDescription(
      `This server (**Mozzex Capital**) is now **permanently closed**.\n\n` +
      `All operations here have ended. Please feel free to **leave the server**.\n\n` +
      `Thank you to everyone who was part of the community.`
    )
    .setFooter({ text: 'Mozzex Capital • Closed', iconURL: 'attachment://mozzex-logo.png' })
    .setTimestamp();

  await noticeChannel.send({ content: '@everyone **Mozzex Capital is closed. You can leave this server.**', embeds: [embed], files: [logo] });
  console.log('✅ Posted closing notice. Remaining channels:', guild.channels.cache.map(c => c.name));
  process.exit(0);
});

client.login(config.token);
