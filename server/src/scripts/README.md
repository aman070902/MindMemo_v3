# DynamoDB Setup Scripts

## Available Scripts

### `npm run setup:tables`
Creates all required DynamoDB tables:
- MindMemosUsers (with email-index GSI)
- MindMemosPosts (with userId-createdAt-index GSI)
- MindMemosChatRooms
- MindMemosMessages

**Usage:**
```bash
cd server
npm run setup:tables
```

**Requirements:**
- DynamoDB Local running (for local dev) OR
- AWS credentials configured (for AWS)

### `npm run seed:rooms`
Seeds default chat rooms into MindMemosChatRooms table:
- anxiety
- depression
- exam-stress
- panic-attacks
- general

**Usage:**
```bash
cd server
npm run seed:rooms
```

**Note:** Run `setup:tables` first to create the ChatRooms table.

## Environment Setup

Make sure your `server/.env` file has:
```env
AWS_REGION=us-east-1
DYNAMODB_ENDPOINT=http://localhost:8000  # For local only
JWT_SECRET=your_secret_key
```

For AWS production, use IAM roles or set:
```env
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
```


