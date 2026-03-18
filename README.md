# QR Transfer MVP

一个面向早期 MVP 的扫码转账前端骨架，技术栈使用 React + Vite + TypeScript + wagmi + viem + Tailwind CSS。

## 环境变量

```bash
cp .env.example .env.local
```

需要配置：

- `VITE_WALLETCONNECT_PROJECT_ID`：WalletConnect Cloud 项目 ID，用于移动端钱包连接
- `VITE_NETWORK_MODE`：`testnet` 或 `mainnet`，建议演示时先用 `testnet`
- `VITE_PUBLIC_APP_URL`：线上 `https` 域名，供 WalletConnect metadata 使用

## MVP 范围

- 连接浏览器钱包
- 连接 WalletConnect 钱包
- 生成商户收款二维码
- 扫描或粘贴二维码内容
- 解析 EIP-681 或纯 EVM 地址
- 自动带出收款地址、链 ID、法币订单金额、备注
- 输入 VND 后按实时汇率换算成等值 USDC
- 支付前二次确认
- 发起 USDC ERC-20 转账
- 支付成功回执卡片
- 本地订单创建与状态回写
- 在链不一致时提示切换网络

当前版本不支持：

- 任意 ERC-20 Token 扫码支付
- 真实后端订单系统
- 交易历史与风控
- 交易级别锁价与服务器签名报价

## 目录结构

```text
src/
  components/
    order-list.tsx
    payment-confirm-modal.tsx
    payment-receipt-card.tsx
    payment-request-card.tsx
    receive-panel.tsx
    scan-panel.tsx
    ui.tsx
    wallet-connect.tsx
  lib/
    orders.ts
    payment.ts
    qr.ts
    utils.ts
    wagmi.ts
  App.tsx
  main.tsx
  styles.css
```

## 运行

```bash
pnpm install
pnpm dev
```

## 真实转账模拟

建议先用测试网跑通完整支付流程，再切主网。

- 推荐模式：`VITE_NETWORK_MODE=testnet`
- 当前测试网支持：`Ethereum Sepolia`、`Polygon PoS Amoy`
- 当前结算币种：测试网 `USDC`

测试步骤：

1. 部署到一个 `https` 域名，或先在桌面浏览器本机调试。
2. 钱包切到 `Ethereum Sepolia` 或 `Polygon PoS Amoy`。
3. 到 Circle 官方测试水龙头申请测试 USDC。
4. 再补一点测试网原生币作为 gas。
5. 进入收款模式创建订单，生成二维码。
6. 用付款模式扫码，输入或确认 `VND` 金额，等待换算成 `USDC`。
7. 确认后发起真实测试网 ERC-20 转账。

参考：

- Circle 官方测试水龙头：https://faucet.circle.com/
- Circle 官方 USDC 合约地址：https://developers.circle.com/stablecoins/usdc-contract-addresses

## 后续建议

1. 接入 WalletConnect，补齐移动端钱包拉起体验。
2. 将 `qr.ts` 扩展成统一支付协议层，兼容 ERC-20、商户订单号、签名校验。
3. 将收款模式和扫码模式继续拆成路由级懒加载，并接入订单查询接口。
