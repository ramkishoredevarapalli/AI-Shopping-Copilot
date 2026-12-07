import AccountPage from '@/components/account-page';
import RequireSignIn from '@/components/require-sign-in';
export default async function AccountRoute({ searchParams }) {
    return <RequireSignIn pathname="/account" searchParams={searchParams}><AccountPage /></RequireSignIn>;
}
