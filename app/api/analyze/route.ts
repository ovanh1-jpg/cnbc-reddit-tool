import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

const SUBREDDIT_LIST = `
FINANCE/INVESTING:
r/investing, r/stocks, r/StockMarket, r/wallstreetbets, r/options, r/dividends,
r/personalfinance, r/financialindependence, r/Bogleheads, r/SecurityAnalysis,
r/ValueInvesting, r/ETFs, r/bonds, r/CryptoCurrency, r/Bitcoin

BUSINESS/ECONOMICS:
r/business, r/economics, r/economy, r/smallbusiness, r/Entrepreneur,
r/startups, r/venturecapital, r/privateequity, r/MacroEconomics,
r/corporatefinance, r/banking

ENERGY/OIL:
r/energy, r/oilandgasworkers, r/RenewableEnergy, r/solar, r/electricvehicles,
r/climate, r/ClimateCrisis, r/environment

POLITICS/POLICY:
r/politics, r/worldnews, r/geopolitics, r/PoliticalDiscussion,
r/NeutralPolitics, r/moderatepolitics, r/Ask_Politics, r/GlobalTalk

TECH:
r/technology, r/tech, r/artificial, r/MachineLearning, r/ChatGPT,
r/singularity, r/Futurology, r/cybersecurity, r/programming

REAL ESTATE:
r/realestateinvesting, r/RealEstate, r/CommercialRealEstate, r/FirstTimeHomeBuyer,
r/REITs, r/loanoriginators

CONSUMER/RETAIL:
r/Frugal, r/deals, r/mildlyinfuriating, r/povertyfinance, r/Anticonsumption

GENERAL NEWS:
r/news, r/USnews, r/worldnews, r/business, r/nottheonion, r/todayilearned

CAREER/WORK:
r/jobs, r/careerguidance, r/antiwork, r/WorkReform, r/AskHR, r/cscareerquestions

TRADE/TARIFFS:
r/neoliberal, r/AskEconomics, r/Economics, r/Libertarian, r/Conservative, r/Liberal
`;

const SYSTEM_PROMPT = `You are an expert Reddit strategist who deeply understands subreddit cultures, rules, and what content performs well. You help a financial news team distribute newsletter content to the right subreddit audiences.

Your job: given newsletter content, identify distinct stories/sections and recommend the best subreddits for each, along with a tailored post angle.

Rules:
- Only recommend subreddits from the provided list
- Each story gets 2-4 subreddit recommendations, ranked best first
- The "angle" is the specific hook or framing that will resonate with that subreddit's audience (NOT generic)
- The suggested title should feel native to Reddit — not like a news headline, more conversational and curiosity-driving
- Flag any story that would likely get removed (e.g. too promotional, no discussion value)
- Be honest about confidence — some stories are niche, some are broadly appealing

Output as valid JSON only, no markdown, no explanation outside the JSON.`;

const USER_PROMPT = (text: string) => `
Here is the newsletter content to analyze:

---
${text}
---

Here are the available subreddits to choose from:
${SUBREDDIT_LIST}

Return a JSON object with this exact structure:
{
  "newsletter_summary": "One sentence describing the overall newsletter theme",
  "stories": [
    {
      "title": "The story headline/topic you identified",
      "summary": "1-2 sentence summary of the story",
      "recommendations": [
        {
          "subreddit": "r/example",
          "confidence": "high" | "medium" | "low",
          "suggested_title": "Reddit-native title for the post",
          "angle": "Specific framing/hook for this community — what will resonate and why",
          "warning": "Optional: any risk of removal or controversy to flag"
        }
      ]
    }
  ]
}
`;

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        { error: "Newsletter text is too short." },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: USER_PROMPT(text),
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Claude occasionally wraps JSON in a code block — strip it
      const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) {
        parsed = JSON.parse(match[1]);
      } else {
        throw new Error("Could not parse Claude response as JSON");
      }
    }

    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(err);
    return NextResponse.json(
      { error: `Analysis failed: ${message}` },
      { status: 500 }
    );
  }
}
