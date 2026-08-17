require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
} = require("discord.js");

const {
    joinVoiceChannel,
    getVoiceConnection,
} = require("@discordjs/voice");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

client.once("clientReady", () => {
    console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;

    if (message.content === "!ping") {
        return message.reply("Pong! 🏓");
    }

    if (message.content.startsWith("!say ")) {
        const text = message.content.slice(5);

        if (!text) {
            return message.reply("Write something after !say");
        }

        return message.channel.send(text);
    }

    if (message.content === "!join") {
        const voiceChannel = message.member.voice.channel;

        if (!voiceChannel) {
            return message.reply("Join a voice channel first!");
        }

        joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: voiceChannel.guild.id,
            adapterCreator: voiceChannel.guild.voiceAdapterCreator,
            selfDeaf: false,
            selfMute: false,
        });

        return message.reply(`Joined **${voiceChannel.name}** 🔊`);
    }

    if (message.content === "!leave") {
        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("I'm not in a voice channel!");
        }

        connection.destroy();

        return message.reply("Bye 👋");
    }

    if (message.content === "!mute") {
        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("I'm not in a voice channel!");
        }

        const voiceChannel = message.guild.members.me.voice.channel;

        if (!voiceChannel) {
            return message.reply("I'm not in a voice channel!");
        }

        await message.guild.members.me.voice.setMute(true);

        return message.reply("I muted myself 🔇");
    }

    if (message.content === "!unmute") {
        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("I'm not in a voice channel!");
        }

        await message.guild.members.me.voice.setMute(false);

        return message.reply("I unmuted myself 🔊");
    }

    if (message.content === "!deafen") {
        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("I'm not in a voice channel!");
        }

        await message.guild.members.me.voice.setDeaf(true);

        return message.reply("I deafened myself 🔇");
    }


    if (message.content === "!undeafen") {
        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("I'm not in a voice channel!");
        }

        await message.guild.members.me.voice.setDeaf(false);

        return message.reply("I undeafened myself 🔊");
    }

    if (message.content === "!dice") {
        const number = Math.floor(Math.random() * 6) + 1;

        return message.reply(`🎲 You got **${number}**`);
    }

    if (message.content === "!coinflip") {
        const result =
            Math.random() < 0.5 ? "Heads 🪙" : "Tails 🪙";

        return message.reply(result);
    }

    if (message.content === "!avatar") {
        return message.channel.send(
            message.author.displayAvatarURL({
                size: 1024,
            })
        );
    }

    if (message.content === "!userinfo") {
        return message.reply(
            `👤 **Username:** ${message.author.username}\n` +
            `🆔 **User ID:** ${message.author.id}\n` +
            `🤖 **Bot:** ${message.author.bot}`
        );
    }

    if (message.content === "!serverinfo") {
        return message.reply(
            `🏠 **Server:** ${message.guild.name}\n` +
            `👥 **Members:** ${message.guild.memberCount}\n` +
            `🆔 **Server ID:** ${message.guild.id}`
        );
    }

    if (message.content.startsWith("!clear ")) {
        const amount = parseInt(
            message.content.split(" ")[1]
        );

        if (isNaN(amount) || amount < 1 || amount > 100) {
            return message.reply(
                "Choose a number between 1 and 100."
            );
        }

        if (
            !message.member.permissions.has(
                "ManageMessages"
            )
        ) {
            return message.reply(
                "You don't have permission to do that!"
            );
        }

        await message.channel.bulkDelete(amount, true);

        const reply = await message.channel.send(
            `🗑️ Deleted ${amount} messages.`
        );

        setTimeout(() => reply.delete(), 3000);
    }
});


client.login(process.env.TOKEN);