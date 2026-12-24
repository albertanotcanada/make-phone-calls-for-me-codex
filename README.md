# Line • AI phone assistant

Built with Astra 6.3 using Codex.

Enter a phone number and a task. Line uses OpenAI GPT-Live and an outbound SIP trunk to call on your behalf. Follow the transcript, type a note to the assistant, and get a recap after the call.

## Try it without credentials

Open `Line.html` directly and choose **Try an example**. Practice mode is scripted and makes no calls.

## Run locally

1. Install Node.js 22 or later. The WebSocket client is included under [ws](ws/LICENSE).
2. Run `node server.cjs` from this directory and open [Line](http://127.0.0.1:4876). On macOS, you can also launch `Start.command`.
3. Open **Settings**, replace the example name, and save your preferences.
4. Under **Connect phone line**, enter your own OpenAI API key, SIP endpoint (such as `sips:example.pstn.twilio.com:5061`), SIP Digest username and password, and authorized caller number in international format. See [OpenAI’s SIP guide](https://developers.openai.com/api/docs/guides/voice-sip).
5. Test with your own phone first. Live calls incur API and carrier charges. Keep the server running until the call ends.

## Privacy and limitations

Run only on a trusted personal computer. Keep credentials out of source control. Line holds credentials entered through Settings in server memory until you quit. The browser stores your name, optional email and preferences locally. The SIP connection details, instructions and call content are processed by OpenAI. Your provider handles the telephone connection.

Only call people who have agreed to AI calling and transcription. Transcription starts at pickup. The assistant is instructed to identify itself. Verify results before relying on them. Menu navigation is limited, and the server requests hangup after five minutes. Avoid sensitive information and emergency calls.

## Tests

Run `node test.cjs` to simulate the call flow. The tests use mock credentials and network responses.
