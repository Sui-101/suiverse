import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json([
    {
      name: "Jinu Ahn",
      link: "https://qj0r9j0vc2.me",
      bio: "Workkkkkking",
      role: "Developer",
      profile:
        "https://common-raver-cad.notion.site/image/https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2Fc6fef559-2885-4547-abcf-5cae44a94aa4%2F2920e986-d99a-4f66-b718-2ba2facd7564%2F47081bbfac754f851c5be299bceb564a.webp?table=block&id=ea714be0-d087-4ae3-b9c4-eda8b5b848e5&spaceId=c6fef559-2885-4547-abcf-5cae44a94aa4&width=250&userId=&cache=v2"
    },
  ]);
}
