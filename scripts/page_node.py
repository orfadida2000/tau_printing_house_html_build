import re
from pathlib import Path

URL_PREFIX = "https://finance.tau.ac.il/print/node/"
THIS_DIR = Path(__file__).expanduser().resolve().parent


def main():
    node_pattern = re.compile(r"\bpage-node-([0-9]+)\b")
    file_pattern = re.compile(r"\b(?:finance\.tau\.ac\.il/)print/([^:]+?):")

    with (
        open(f"{THIS_DIR}/page_node_search.txt", encoding="utf-8") as infile,
        open(f"{THIS_DIR}/page_node_ids_summary.txt", "w", encoding="utf-8") as outfile,
    ):
        print_file = None
        lines = {}
        for line in infile:
            match_file = file_pattern.search(line)
            if match_file:
                print_file = match_file.group(1)
                continue
            match_node = node_pattern.search(line)
            if match_node:
                if not print_file:
                    raise ValueError("File name not found before node ID.")

                node_id = match_node.group(1)
                split_file = print_file.rstrip(".html").split("@")
                if len(split_file) == 1:
                    full_url = f"{URL_PREFIX}{node_id}"
                elif len(split_file) == 2:
                    query_param = split_file[1]
                    full_url = f"{URL_PREFIX}{node_id}?{query_param}"
                else:
                    raise ValueError("Unexpected format in file name.")
                lines[f'"{full_url}"'] = print_file
                print_file = None  # Reset for next iteration

        lines = sorted(lines.items(), key=lambda x: x[0])
        lines_formatted = [rf"{url} \  # {fname}" for url, fname in lines]
        outfile.write("\n".join(lines_formatted))

    print(f"Page node IDs summary written to: {THIS_DIR / 'page_node_ids_summary.txt'}")


if __name__ == "__main__":
    main()
