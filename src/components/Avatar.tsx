type Props = { url: string | null; name: string; size?: number };

export default function Avatar({ url, name, size = 96 }: Props) {
    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");
    const style = { width: size, height: size };

    if (url) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={url} alt="" width={size} height={size} style={style} className="rounded-full object-cover" />;
    }
    return (
        <div aria-hidden style={style} className="flex items-center justify-center rounded-full bg-neutral-200 text-xl font-semibold text-neutral-600">
            {initials}
        </div>
    );
}