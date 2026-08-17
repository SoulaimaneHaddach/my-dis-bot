require("dotenv").config();

const { Client, GatewayIntentBits, PermissionsBitField } = require("discord.js");
const { Player } = require("discord-player");
const { DefaultExtractors } = require("@discord-player/extractor");

const PREFIX = "!";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

const player = new Player(client);

client.once("clientReady", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    try {
        await player.extractors.loadMulti(DefaultExtractors);
        console.log("Music system ready 🎵");
    } catch (error) {
        console.error("Extractor load error:", error);
    }
});

player.events.on("playerStart", (queue, track) => {
    queue.metadata.channel.send(`▶️ Now playing: **${track.title}**`).catch(() => {});
});

player.events.on("emptyChannel", (queue) => {
    queue.delete();
});

player.events.on("emptyQueue", (queue) => {
    queue.metadata.channel.send("📭 Queue finished.").catch(() => {});
});

player.events.on("playerError", (queue, error) => {
    console.error("PLAYER ERROR:", error);
    queue.metadata.channel.send("❌ Something went wrong while playing that track.").catch(() => {});
});

player.events.on("error", (queue, error) => {
    console.error("QUEUE ERROR:", error);
});

function getQueue(guildId) {
    return player.nodes.get(guildId);
}

function requireVoiceChannel(message) {
    const voiceChannel = message.member.voice.channel;
    if (!voiceChannel) {
        message.reply("Join a voice channel first!");
        return null;
    }
    return voiceChannel;
}

function requireQueue(message) {
    const queue = getQueue(message.guild.id);
    if (!queue) {
        message.reply("Nothing is playing.");
        return null;
    }
    return queue;
}

function requireBotVoiceMember(message) {
    const member = message.guild.members.me;
    if (!member.voice.channel) {
        message.reply("I'm not in a voice channel!");
        return null;
    }
    return member;
}

const commands = {
    async ping(message) {
        await message.reply("Pong! 🏓");
    },

    async say(message, args) {
        const text = args.join(" ").trim();
        if (!text) {
            return message.reply("Write something after !say");
        }
        await message.channel.send(text);
    },

    async join(message) {
        const voiceChannel = requireVoiceChannel(message);
        if (!voiceChannel) return;

        try {
            let queue = getQueue(message.guild.id);
            if (!queue) {
                queue = player.nodes.create(message.guild, { metadata: message });
            }
            await queue.connect(voiceChannel, {
                deaf: false,
                mute: false,
            });
            await message.reply(`Joined **${voiceChannel.name}** 🔊`);
        } catch (error) {
            console.error("JOIN ERROR:", error);
            await message.reply("❌ Couldn't join the voice channel.");
        }
    },

    async leave(message) {
        const queue = requireQueue(message);
        if (!queue) return;
        queue.delete();
        await message.reply("Bye 👋");
    },

    async play(message, args) {
        const query = args.join(" ").trim();
        if (!query) {
            return message.reply("Give me a song or Spotify link 🎵");
        }

        const voiceChannel = requireVoiceChannel(message);
        if (!voiceChannel) return;

        try {
            const { track } = await player.play(voiceChannel, query, {
                nodeOptions: {
                    metadata: message,
                    volume: 100,
                },
            });
            await message.reply(`🎵 **${track.title}** added to the queue`);
        } catch (error) {
            console.error("PLAY ERROR:", error);
            await message.reply("❌ I couldn't play that song.");
        }
    },

    async pause(message) {
        const queue = requireQueue(message);
        if (!queue) return;
        queue.node.setPaused(true);
        await message.reply("⏸️ Paused");
    },

    async resume(message) {
        const queue = requireQueue(message);
        if (!queue) return;
        queue.node.setPaused(false);
        await message.reply("▶️ Resumed");
    },

    async skip(message) {
        const queue = requireQueue(message);
        if (!queue) return;
        if (!queue.currentTrack) {
            return message.reply("Nothing is playing.");
        }
        queue.node.skip();
        await message.reply("⏭️ Skipped");
    },

    async stop(message) {
        const queue = requireQueue(message);
        if (!queue) return;
        queue.delete();
        await message.reply("⏹️ Stopped");
    },

    async mute(message) {
        const member = requireBotVoiceMember(message);
        if (!member) return;
        await member.voice.setMute(true);
        await message.reply("🔇 Muted");
    },

    async unmute(message) {
        const member = requireBotVoiceMember(message);
        if (!member) return;
        await member.voice.setMute(false);
        await message.reply("🔊 Unmuted");
    },

    async deafen(message) {
        const member = requireBotVoiceMember(message);
        if (!member) return;
        await member.voice.setDeaf(true);
        await message.reply("🔇 Deafened");
    },

    async undeafen(message) {
        const member = requireBotVoiceMember(message);
        if (!member) return;
        await member.voice.setDeaf(false);
        await message.reply("🔊 Undeafened");
    },

    async dice(message) {
        const number = Math.floor(Math.random() * 6) + 1;
        await message.reply(`🎲 You got **${number}**`);
    },

    async coinflip(message) {
        const result = Math.random() < 0.5 ? "Heads 🪙" : "Tails 🪙";
        await message.reply(result);
    },

    async avatar(message) {
        await message.channel.send(
            message.author.displayAvatarURL({ size: 1024 })
        );
    },

    async userinfo(message) {
        await message.reply(
            `👤 **Username:** ${message.author.username}\n` +
            `🆔 **User ID:** ${message.author.id}\n` +
            `🤖 **Bot:** ${message.author.bot}`
        );
    },

    async serverinfo(message) {
        await message.reply(
            `🏠 **Server:** ${message.guild.name}\n` +
            `👥 **Members:** ${message.guild.memberCount}\n` +
            `🆔 **Server ID:** ${message.guild.id}`
        );
    },

    async queue(message) {
        const queue = requireQueue(message);
        if (!queue) return;

        const current = queue.currentTrack;
        const upcoming = queue.tracks.toArray();

        if (!current) {
            return message.reply("Nothing is playing.");
        }

        let list = `▶️ **Now Playing:** ${current.title}\n\n`;

        if (upcoming.length === 0) {
            list += "Queue is empty.";
        } else {
            list += upcoming
                .slice(0, 10)
                .map((track, i) => `${i + 1}. ${track.title}`)
                .join("\n");

            if (upcoming.length > 10) {
                list += `\n...and ${upcoming.length - 10} more`;
            }
        }

        await message.reply(list);
    },

    async nowplaying(message) {
        const queue = requireQueue(message);
        if (!queue) return;

        const track = queue.currentTrack;
        if (!track) {
            return message.reply("Nothing is playing.");
        }

        const progress = queue.node.createProgressBar();
        await message.reply(`🎵 **${track.title}**\n${progress}`);
    },

    async volume(message, args) {
        const queue = requireQueue(message);
        if (!queue) return;

        const level = parseInt(args[0], 10);

        if (isNaN(level) || level < 0 || level > 100) {
            return message.reply(`Current volume: **${queue.node.volume}%**. Use \`!volume 0-100\` to change it.`);
        }

        queue.node.setVolume(level);
        await message.reply(`🔊 Volume set to **${level}%**`);
    },

    async loop(message, args) {
        const queue = requireQueue(message);
        if (!queue) return;

        const modes = { off: 0, track: 1, queue: 2, autoplay: 3 };
        const mode = args[0]?.toLowerCase();

        if (!mode || !(mode in modes)) {
            return message.reply("Use `!loop off`, `!loop track`, `!loop queue`, or `!loop autoplay`.");
        }

        queue.setRepeatMode(modes[mode]);
        await message.reply(`🔁 Loop mode set to **${mode}**`);
    },

    async help(message) {
        const list = Object.keys(commands).map((name) => `\`${PREFIX}${name}\``).join(", ");
        await message.reply(`**Available commands:**\n${list}`);
    },

    async clear(message, args) {
        const amount = parseInt(args[0], 10);

        if (isNaN(amount) || amount < 1 || amount > 100) {
            return message.reply("Choose a number between 1 and 100.");
        }

        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            return message.reply("You don't have permission to do that!");
        }

        const deleted = await message.channel.bulkDelete(amount, true);
        const reply = await message.channel.send(
            `🗑️ Deleted ${deleted.size} messages.`
        );
        setTimeout(() => reply.delete().catch(() => {}), 3000);
    },
};

client.on("messageCreate", async (message) => {
    if (message.author.bot || !message.guild) return;
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    const command = commands[commandName];

    if (!command) return;

    try {
        await command(message, args);
    } catch (error) {
        console.error(`COMMAND ERROR (${commandName}):`, error);
        message.reply("❌ Something went wrong running that command.").catch(() => {});
    }
});

client.login(process.env.TOKEN);