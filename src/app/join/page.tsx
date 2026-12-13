import Link from "next/link";
import { JoinClass } from "@/components/ClassTools";

// Student joins the teacher's class with a 6-letter code.
export default function JoinPage() {
  return (
    <>
      <header className="hero slim">
        <nav className="topnav">
          <Link href="/">الرئيسية</Link>
          <span className="role">انضم لصف</span>
          <span />
        </nav>
        <h1>انضم لصفك</h1>
        <p>اكتب الكود اللي أعطاك ياه معلمك، وهيك بيقدر يشوف تقدّمك بالمحادثات.</p>
      </header>
      <main>
        <JoinClass />
      </main>
    </>
  );
}
