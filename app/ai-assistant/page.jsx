import AIAssistant from '@/components/ai-assistant';
import RequireSignIn from '@/components/require-sign-in';
export default async function AIAssistantPage({ searchParams }) {
    return <RequireSignIn pathname="/ai-assistant" searchParams={searchParams}><AIAssistant /></RequireSignIn>;
}
