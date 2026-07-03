import { Command } from "../types/command.type.js"

const helpCommand: Command = {
    name: "help",
    description: "Menampilkan semua perintah",
    withPrefix: true,
    execute: async ({ sock, m, commands, msgProvider, pollManager }) => {
        const userInfo = await m.auth.getUserInfo()
        const statusText = userInfo
            ? `✅ *Status:* Terhubung (${userInfo.name})`
            : `⚠️ *Status:* Belum Login (Ketik *.login*)`;

        await m.reply(msgProvider.get('default', {
            status: statusText 
        })!)

        // Kumpulkan unique commands (menghindari duplikasi jika ada alias di dalam map)
        const uniqueCommands = Array.from(new Set(commands.values()))
        const commandList = uniqueCommands.map(cmd => `.${cmd.name}`)
        
        // WhatsApp Poll maksimal 12 opsi
        const pollValues = commandList.slice(0, 12)

        try {
            const choice = await pollManager.sendPoll(sock, m.chat, {
                name: "Daftar Perintah (Pilih untuk menjalankan):",
                values: pollValues
            })

            const cmdName = choice.startsWith('.') ? choice.slice(1) : choice
            const selectedCommand = commands.get(cmdName)

            if (selectedCommand) {
                // Jalankan command yang dipilih
                await selectedCommand.execute({ sock, m, args: [], commands, command: cmdName, msgProvider, pollManager })
            }
        } catch (err) {
            // Timeout / dibatalkan
        }
    }
}

export default helpCommand