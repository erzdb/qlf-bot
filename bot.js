// ============================================
//  BOT DISCORD - Auto-rôle Membre + Logo QLF
//  Dépendances : discord.js v14
// ============================================

const { Client, GatewayIntentBits, Events, EmbedBuilder, ActivityType } = require('discord.js');

// ─── CONFIGURATION ───────────────────────────
const TOKEN = process.env.TOKEN;
const ROLE_NAME = 'membre';             // ← Nom exact du rôle (respecte la casse)
const WELCOME_CHANNEL_NAME = '🛬・arrivée'; // ← Nom du salon de bienvenue (ou null pour désactiver)
// ─────────────────────────────────────────────

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ── Bot prêt ──────────────────────────────────
client.once(Events.ClientReady, (c) => {
  console.log(`✅ Connecté en tant que ${c.user.tag}`);

  // Statut du bot
  c.user.setPresence({
    activities: [{ name: '👑 QLF Official', type: ActivityType.Watching }],
    status: 'online',
  });
});

// ── Nouveau membre ────────────────────────────
client.on(Events.GuildMemberAdd, async (member) => {
  console.log(`📥 ${member.user.tag} vient de rejoindre ${member.guild.name}`);

  // 1. Attribution du rôle membre
  try {
    const role = member.guild.roles.cache.find(
      (r) => r.name.toLowerCase() === ROLE_NAME.toLowerCase()
    );

    if (!role) {
      console.error(`❌ Rôle "${ROLE_NAME}" introuvable. Vérifie le nom dans la config.`);
    } else {
      await member.roles.add(role);
      console.log(`✅ Rôle "${ROLE_NAME}" attribué à ${member.user.tag}`);
    }
  } catch (err) {
    console.error(`❌ Erreur lors de l'attribution du rôle :`, err);
  }

  // 2. Message de bienvenue (optionnel)
  if (WELCOME_CHANNEL_NAME) {
    try {
      const channel = member.guild.channels.cache.find(
        (c) => c.name.toLowerCase() === WELCOME_CHANNEL_NAME.toLowerCase()
      );

      if (channel) {
        const embed = new EmbedBuilder()
          .setColor(0xFFD700)
          .setTitle('👑  Bienvenue sur QLF !')
          .setDescription(
            `Salut <@${member.id}>, bienvenue sur le serveur **QLF** !\n\n` +
            `Tu as automatiquement reçu le rôle **@${ROLE_NAME}**.\n` +
            `Bonne ambiance à toi 🔥`
          )
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .setFooter({ text: 'QLF Official' })
          .setTimestamp();

        await channel.send({ embeds: [embed] });
      }
    } catch (err) {
      console.error(`❌ Erreur lors de l'envoi du message de bienvenue :`, err);
    }
  }
});

// ── Commande ping (préfixe !) ─────────────────
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith('!')) return;

  const args = message.content.slice(1).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === 'ping') {
    const sent = await message.reply('🏓 Calcul...');
    sent.edit(`🏓 Pong ! Latence : **${client.ws.ping}ms**`);
  }

  if (command === 'membres') {
    const count = message.guild.memberCount;
    message.reply(`👑 Le serveur QLF compte **${count}** membres.`);
  }
});

// ── Connexion ─────────────────────────────────
const spamMap = new Map();

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;

  const userId = message.author.id;
  const now = Date.now();

  if (!spamMap.has(userId)) {
    spamMap.set(userId, { count: 1, firstMessage: now });
  } else {
    const data = spamMap.get(userId);

    if (now - data.firstMessage < 5000) {
      data.count++;

      if (data.count >= 5) {
        await message.member.timeout(60000 * 5, 'Anti-spam');
        await message.channel.send(`🚨 <@${userId}> a été mute 5 minutes pour spam !`);
        spamMap.delete(userId);
      }
    } else {
      spamMap.set(userId, { count: 1, firstMessage: now });
    }
  }
});
client.login(TOKEN);
