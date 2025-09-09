# AI Financial Assistant Setup

## Overview
The AI Financial Assistant is a specialized chatbot that provides personalized financial advice tailored to the Tanzanian context. It uses OpenAI's GPT-4 model to generate responses based on local financial regulations, products, and user profiles.

## Features
- **Tanzanian Context**: Specialized knowledge of local banks, regulations, and financial products
- **Personalized Advice**: Tailored recommendations based on user financial profiles
- **Calculator Integration**: Direct links to relevant financial calculators
- **Multilingual Support**: Available in English and Swahili
- **Secure & Private**: User data is protected and never shared

## Setup Instructions

### 1. Environment Variables
Add the following environment variable to your `.env.local` file:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Get OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and add it to your `.env.local` file

### 3. API Usage
The AI Assistant will automatically:
- Use the API key when available
- Show a helpful error message when the key is missing
- Gracefully handle API rate limits and errors

## How It Works

### 1. User Query Processing
- User asks a financial question
- System checks if user is signed in
- Retrieves user profile data (if available)
- Prepares context with Tanzanian financial information

### 2. AI Response Generation
- Sends query to OpenAI GPT-4 with context
- Includes Tanzanian banking, regulations, and economic data
- Tailors response to user's financial profile
- Suggests relevant calculators

### 3. Response Delivery
- Returns personalized financial advice
- Includes practical examples
- Provides links to relevant calculators
- Maintains conversation history

## Tanzanian Financial Context

The assistant includes comprehensive information about:

### Banking
- Major banks: CRDB, NMB, Equity, Absa, NCBA, DTB, Ecobank
- Mobile money: M-Pesa, Tigo Pesa, Airtel Money, HaloPesa
- Interest rates for savings, loans, and mortgages

### Regulations
- Bank of Tanzania (BOT)
- Tanzania Insurance Regulatory Authority (TIRA)
- Dar es Salaam Stock Exchange (DSE)
- Tanzania Revenue Authority (TRA)

### Economic Factors
- Current inflation rates
- GDP growth
- Unemployment statistics
- Minimum wage information

## Security & Privacy

- **Data Encryption**: All user data is encrypted in transit and at rest
- **No Data Sharing**: User information is never shared with third parties
- **Anonymous Usage**: Users can use the assistant without signing in
- **Profile Integration**: Signed-in users get personalized advice based on their financial data

## Troubleshooting

### Common Issues

1. **"AI Assistant is not available"**
   - Check if `OPENAI_API_KEY` is set in your environment variables
   - Verify the API key is valid and has sufficient credits

2. **Slow responses**
   - This is normal for AI processing
   - Responses typically take 2-5 seconds

3. **Generic responses**
   - Ensure user is signed in for personalized advice
   - Check if user profile data is complete

### Support
For technical issues or questions about the AI Assistant, please contact the development team.

## Cost Considerations

- OpenAI API usage is charged per token
- Typical conversation costs: $0.01 - $0.05 per query
- Monitor usage through OpenAI dashboard
- Consider implementing usage limits for production

## Future Enhancements

- Voice input/output support
- Document upload for analysis
- Integration with more financial data sources
- Advanced personalization based on spending patterns
- Multi-language support for more local languages
