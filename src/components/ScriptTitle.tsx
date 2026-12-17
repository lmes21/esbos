export default function ScriptTitle({ text }: { text: string }) {
    const words = text.trim().split(/\s+/);
    if (words.length < 2) return <>{text}</>;
    const last = words.pop();
    return (
        <>
            {words.join(" ")}{" "}
            <span className="font-script text-[1.15em] normal-case leading-none text-accent">{last}</span>
        </>
    );
}