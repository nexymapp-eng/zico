#!/bin/bash
# end-to-end smoke test: starts server on a temp file and exercises the flows
cd "$(dirname "$0")"; export PORT=8799 DATA_FILE=/tmp/z2test.json APP_SECRET=t ALLOW_DEV_GRANT=1 STRIPE_WEBHOOK_SECRET=whsec_x; rm -f $DATA_FILE
node server.js >/tmp/z2.log 2>&1 & P=$!; sleep 1.5
A=http://localhost:$PORT/api; J='-H Content-Type:application/json'; pass=0; fail=0
t(){ if echo "$2" | grep -q "$3"; then pass=$((pass+1)); echo "PASS $1"; else fail=$((fail+1)); echo "FAIL $1: $2" | head -c 300; echo; fi; }
t health "$(curl -s $A/health)" '"ok":true'
t content "$(curl -s "$A/content/daily?topic=travel&level=A1")" '"quiz"'
S1=$(curl -s $J -d '{"email":"a@x.com","password":"password1","name":"Ali"}' $A/auth/signup); T1=$(echo $S1|jq -r .data.token); I1=$(echo $S1|jq -r .data.user.id)
S2=$(curl -s $J -d '{"email":"b@x.com","password":"password2","name":"Bassem"}' $A/auth/signup); T2=$(echo $S2|jq -r .data.token); I2=$(echo $S2|jq -r .data.user.id)
t signup "$S1" '"token"'
t dup_email "$(curl -s $J -d '{"email":"a@x.com","password":"password1"}' $A/auth/signup)" 'مستخدم'
t bad_login "$(curl -s $J -d '{"email":"a@x.com","password":"nope"}' $A/auth/login)" 'غلط'
t no_token "$(curl -s $A/me)" 'سجّل'
t forged "$(curl -s -H 'Authorization: Bearer x.y' $A/me)" 'سجّل'
t chat_nonfriend "$(curl -s $J -H "Authorization: Bearer $T1" -d "{\"to\":\"$I2\",\"text\":\"hi\"}" $A/chat/send)" 'مش صديقك'
t add "$(curl -s $J -H "Authorization: Bearer $T1" -d "{\"id\":\"$I2\"}" $A/friends/add)" 'pending'
t incoming "$(curl -s -H "Authorization: Bearer $T2" $A/friends)" "$I1"
t accept "$(curl -s $J -H "Authorization: Bearer $T2" -d "{\"id\":\"$I1\"}" $A/friends/accept)" '"ok":true'
t chat "$(curl -s $J -H "Authorization: Bearer $T1" -d "{\"to\":\"$I2\",\"text\":\"hello\"}" $A/chat/send)" 'hello'
t chat_read "$(curl -s -H "Authorization: Bearer $T2" "$A/chat?with=$I1")" 'hello'
curl -s $J -H "Authorization: Bearer $T1" -d '{"xp":40}' $A/progress/xp >/dev/null; curl -s $J -H "Authorization: Bearer $T2" -d '{"xp":10}' $A/progress/xp >/dev/null
t league "$(curl -s -H "Authorization: Bearer $T2" $A/league | jq -c '.data.rows|map(.name)')" '\["Ali","Bassem"\]'
t moment "$(curl -s $J -H "Authorization: Bearer $T1" -d '{"text":"day 1"}' $A/moments)" 'day 1'
t moments_feed "$(curl -s -H "Authorization: Bearer $T2" $A/moments)" 'day 1'
for i in 1 2 3; do curl -s $J -H "Authorization: Bearer $T1" -X POST $A/content/generate >/dev/null; done
t free_gen_limit "$(curl -s $J -H "Authorization: Bearer $T1" -X POST $A/content/generate)" 'الحد اليومي'
t checkout_unconfigured "$(curl -s $J -H "Authorization: Bearer $T1" -d '{"plan":"m"}' $A/plan/checkout)" 'not_configured'
curl -s $J -H "Authorization: Bearer $T1" -X POST $A/plan/dev-grant >/dev/null
t pro_unlock "$(curl -s $J -H "Authorization: Bearer $T1" -X POST $A/content/generate)" 'regenerated'
BODY="{\"id\":\"evt_1\",\"type\":\"checkout.session.completed\",\"data\":{\"object\":{\"client_reference_id\":\"$I2\",\"customer\":\"cus_1\"}}}"; TS=$(date +%s)
SIG=$(printf '%s' "$TS.$BODY" | openssl dgst -sha256 -hmac whsec_x | awk '{print $2}')
t webhook_bad_sig "$(curl -s -H 'stripe-signature: t=1,v1=00' -d "$BODY" $A/webhooks/stripe)" 'bad signature'
t webhook_ok "$(curl -s -H "stripe-signature: t=$TS,v1=$SIG" -d "$BODY" $A/webhooks/stripe)" '"ok":true'
t webhook_replay "$(curl -s -H "stripe-signature: t=$TS,v1=$SIG" -d "$BODY" $A/webhooks/stripe)" 'dup'
t webhook_upgrades "$(curl -s -H "Authorization: Bearer $T2" $A/me)" '"plan":"pro"'
t xss_name "$(curl -s $J -d '{"email":"c@x.com","password":"password3","name":"<img onerror=x>"}' $A/auth/signup | jq -r .data.user.name)" '^img onerror=x$'
t bad_level "$(curl -s $J -d '{"email":"d@x.com","password":"password4","level":"<b>"}' $A/auth/signup | jq -r .data.user.level)" '^A1$'
t long_pw "$(curl -s $J -d "{\"email\":\"e@x.com\",\"password\":\"$(head -c 200 /dev/zero | tr '\0' a)\"}" $A/auth/signup)" '128'
t xp_cap "$(curl -s $J -H "Authorization: Bearer $T1" -d '{"xp":9999}' $A/progress/xp | jq -r .data.xp)" '^90$'
t xp_zero "$(curl -s $J -H "Authorization: Bearer $T1" -d '{"xp":0}' $A/progress/xp)" 'xp'
t levels_differ "$(for l in A1 B1; do curl -s "$A/content/daily?topic=work&level=$l" | jq -r '.data.words|map(.w)|join(",")'; done | sort -u | wc -l)" '^[12]$'
t admin_only_regen "$(curl -s $J -H "Authorization: Bearer $T2" -X POST $A/content/generate | jq -r .data.regenerated)" '^0$'
echo "RESULT pass=$pass fail=$fail"; kill $P
