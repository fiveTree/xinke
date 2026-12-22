#!/bin/bash
# 恢复沙箱 SSH 免密推送配置（沙箱重建后 ~/.ssh 会丢失，运行本脚本一键恢复）
# 用法: bash scripts/restore-ssh.sh
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SSH_DIR="${SCRIPT_DIR}/../.deploy/ssh"

if [ ! -f "${SSH_DIR}/xinke-git-sync" ]; then
  echo "❌ 未找到 ${SSH_DIR}/xinke-git-sync，请先确认 .deploy/ssh 存在（该目录不入 git）"
  exit 1
fi

mkdir -p ~/.ssh && chmod 700 ~/.ssh
cp "${SSH_DIR}/xinke-git-sync" ~/.ssh/xinke-git-sync
cp "${SSH_DIR}/xinke-git-sync.pub" ~/.ssh/xinke-git-sync.pub
chmod 600 ~/.ssh/xinke-git-sync
chmod 644 ~/.ssh/xinke-git-sync.pub

cat > ~/.ssh/config <<'EOF'
Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/xinke-git-sync
  IdentitiesOnly yes
  StrictHostKeyChecking accept-new
EOF
chmod 600 ~/.ssh/config

echo "✅ SSH 配置已恢复"
echo "   公钥指纹: $(ssh-keygen -lf ~/.ssh/xinke-git-sync.pub | awk '{print $2}')"
echo "   （GitHub 上的公钥仍有效，无需重新添加）"