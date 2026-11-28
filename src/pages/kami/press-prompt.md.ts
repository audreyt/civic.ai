import { kamiPressPrompt } from "../../lib/kamiPrompt";

export function GET() {
    return new Response(kamiPressPrompt.en, {
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
}
