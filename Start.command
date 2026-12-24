#!/bin/zsh
cd "${0:A:h}"
if ! command -v node >/dev/null; then
  source "$HOME/.nvm/nvm.sh" 2>/dev/null
fi
node server.cjs &
server=$!
trap 'kill $server 2>/dev/null' EXIT
sleep 1
kill -0 $server && open http://127.0.0.1:4876
wait $server
