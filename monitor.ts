import "dotenv/config";
import fetch from "node-fetch";
import { ethers } from "ethers";

const provider = new ethers.WebSocketProvider(process.env.WSS_MAINNET!);

const abi = [
  "event Transfer(address indexed from, address indexed to, uint256 value)",
];

const tokenContract = new ethers.Contract(
  process.env.TOKEN_ADDRESS!,
  abi,
  provider
);

async function sendTelegramMessage(message: string) {
  const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;
  const body = {
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text: message,
    parse_mode: "Markdown",
  };

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("텔레그램 전송 실패:", error);
  }
}

const initialize = async () => {
  tokenContract.on("Transfer", async (from, to, value, event) => {
    const msg = `🚀 *토큰 전송 감지*  
발송: ${from}  
수령: ${to}  
수량: ${ethers.formatUnits(value, 6)} 개`;
    await sendTelegramMessage(msg);
  });
};

initialize();
