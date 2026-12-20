# Installing DereliTV on a Samsung TV

About an hour the first time. macOS steps shown; Windows and Linux work the same with Samsung's tools.

You need: the TV and the computer on the same network, a free [Samsung account](https://account.samsung.com/),
Node.js 20 or newer, Git.

## 1. TV: turn on Developer Mode
1. Home, **Apps**, scroll to the bottom, **App Settings**.
2. Press **1 2 3 4 5** on the remote's number pad.
3. Developer mode **On**, enter your computer's IP as **Host PC IP**, OK, then **power the TV off and on** (hold the power button).

## 2. Computer: Tizen CLI
```sh
curl -fLO https://download.tizen.org/sdk/Installer/tizen-sdk_10.0/web-cli_Tizen_SDK_10.0_macos-64.bin
chmod +x web-cli_Tizen_SDK_10.0_macos-64.bin
./web-cli_Tizen_SDK_10.0_macos-64.bin --show-license     # read it, then:
./web-cli_Tizen_SDK_10.0_macos-64.bin --accept-license ~/tizen-studio
```
On Apple Silicon the tools run under Rosetta 2.

## 3. Samsung's certificate tool
```sh
git clone https://github.com/Samsung/tizen-agent-skills ~/tizen-agent-skills
node ~/tizen-agent-skills/tizen-sdk-skills/common/lib/cli/sdk-init-cli.js ~/tizen-studio
```

## 4. This project
```sh
git clone <this repository> dereli-tv && cd dereli-tv
cp scripts/tizen-env.example.sh scripts/tizen-env.sh      # git-ignored; set TV_IP and the profile name
. scripts/tizen-env.sh
sdb connect "$TV"
sdb -s "$TV" shell 0 getduid                              # put the result in DUID= and source the file again
```
macOS: if `sdb connect` says "failed to connect" although the TV port is open, the `sdb` background server lacks the
Local Network permission. Start it from the Terminal app once (`sdb kill-server; sdb connect <ip>:26101`).

## 5. Samsung certificate for your TV
```sh
mkdir -p ~/.dereli-secrets && chmod 700 ~/.dereli-secrets
(umask 077; printf 'TIZEN_CERTIFICATE_PASSWORD=%sAa1\n' "$(openssl rand -base64 30 | tr -dc 'A-Za-z0-9' | cut -c1-20)" > ~/.dereli-secrets/cert-password.env)
node "$CERTCLI" generate-samsung-author --profile-name "$PROFILE" --identity "DereliTV" --country <XX> --password-file ~/.dereli-secrets/cert-password.env
node "$CERTCLI" generate-samsung-distributor --profile-name "$PROFILE" --duid-list "$DUID" --privilege Public --password-file ~/.dereli-secrets/cert-password.env
cp "$CA_DIR/vd_tizen_dev_public2.crt" "$CERT_DIR/"
PW="$(sed -n 's/^TIZEN_CERTIFICATE_PASSWORD=//p' ~/.dereli-secrets/cert-password.env)"
tizen security-profiles add -n "$PROFILE" -A -a "$CERT_DIR/author.p12" -p "$PW" -d "$CERT_DIR/distributor.p12" -dp "$PW" -dc "$CERT_DIR/vd_tizen_dev_public2.crt"
unset PW
tizen cli-config "profiles.path=$TIZEN_DATA/profile/profiles.xml"
```
The first command opens a Samsung sign-in in your browser (5 minutes). Certificates are valid for one year.
Back up `author.p12` and the password file: updates must be signed with the same author certificate.

## 6. Configure, build, install
- Weather cities: copy the `places` list from `app/js/config.js` into `app/js/local-config.js` (git-ignored) and edit it.
- Build and install:
```sh
sh scripts/build.sh
sh scripts/install.sh
```
Afterwards turn Developer Mode off again so the debug port is not left open on your network.

## Refreshing the data
```sh
python3 tools/gen-data.py <PLAYLISTS.md> <dir of countries/*.m3u> <flags/4x3 dir>   # country list
python3 tools/assign-continents.py <regions.json>                                  # continents
python3 tools/validate-all.py <dir of countries/*.m3u>                              # stream health + history
```
