import AIShoppingCopilotHome from '@/components/mobilemart-home';
import RequireSignIn from '@/components/require-sign-in';
export default async function Page({ searchParams }) {
    return <RequireSignIn pathname="/" searchParams={searchParams}><AIShoppingCopilotHome /></RequireSignIn>;
}
