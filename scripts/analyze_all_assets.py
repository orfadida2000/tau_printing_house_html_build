import csv
import html
import itertools
import re
import textwrap
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import unquote

import matplotlib.pyplot as plt

THIS_DIR = Path(__file__).expanduser().resolve(strict=True).parent
FINANCE_DIR = THIS_DIR.parent / "finance.tau.ac.il"
HTML_BASE_DIR = (FINANCE_DIR / "print").resolve(strict=True)
JS_BASE_DIR = (FINANCE_DIR / "print").resolve(strict=True)
CSS_BASE_DIR = (FINANCE_DIR / "sites/default/files/advagg_css").resolve(strict=True)
BASE_DIR_MAP = {
    "html": HTML_BASE_DIR,
    "js": JS_BASE_DIR,
    "css": CSS_BASE_DIR,
}


def write_length_count_csv(length_to_count: dict[int, int]) -> None:
    with open(THIS_DIR / "raw_asset_length_count.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["asset length", "count"])
        for length in sorted(length_to_count.keys()):
            count = length_to_count[length]
            w.writerow([length, count])

    print(f"Length to count data written to: {THIS_DIR / 'raw_asset_length_count.csv'}")


def plot_length_hist_bar(length_to_count_map: dict[int, int], save_fig: bool = False) -> None:
    if not length_to_count_map:
        raise ValueError("length_to_count_map is empty")

    xs = sorted(length_to_count_map)
    ys = [length_to_count_map[x] for x in xs]
    y_max = max(ys)

    fig, ax = plt.subplots()
    ax.bar(xs, ys)

    ax.set_xticks(xs)
    ax.set_yticks(range(0, y_max + 1, 1))

    ax.set_xlabel("raw asset length")
    ax.set_ylabel("count")
    ax.set_title("Bar: raw asset length -> count")
    fig.tight_layout()

    if save_fig:
        fig.savefig(THIS_DIR / "raw_asset_length_hist_bar.png", dpi=300)


def plot_length_hist_step(length_to_count_map: dict[int, int], save_fig: bool = False) -> None:
    if not length_to_count_map:
        raise ValueError("length_to_count_map is empty")

    xs = sorted(length_to_count_map)
    ys = [length_to_count_map[x] for x in xs]
    y_max = max(ys)

    fig, ax = plt.subplots()
    ax.step(xs, ys, where="mid")

    ax.set_xticks(xs)
    ax.set_yticks(range(0, y_max + 1, 1))

    ax.set_xlabel("raw asset length")
    ax.set_ylabel("count")
    ax.set_title("Step: raw asset length -> count")
    fig.tight_layout()

    if save_fig:
        fig.savefig(THIS_DIR / "raw_asset_length_hist_step.png", dpi=300)


def plot_both_length_hists(length_to_count_map: dict[int, int], save_fig: bool = False) -> None:
    plot_length_hist_bar(length_to_count_map, save_fig=save_fig)
    plot_length_hist_step(length_to_count_map, save_fig=save_fig)
    plt.show()


@dataclass(slots=True)
class LineRawAssetsLengthInfo:
    len_list: list[int] = field(init=False, default_factory=list)

    @property
    def num_assets(self) -> int:
        self._assertions()
        return len(self.len_list)

    @property
    def min_length(self) -> int | None:
        if self.num_assets == 0:
            return None
        return min(self.len_list)

    @property
    def max_length(self) -> int | None:
        if self.num_assets == 0:
            return None
        return max(self.len_list)

    @property
    def sum_length(self) -> int:
        if self.num_assets == 0:
            return 0
        return sum(self.len_list)

    @property
    def avg_length(self) -> float | None:
        if self.num_assets == 0:
            return None
        return self.sum_length / self.num_assets

    def append_raw_asset_length(self, raw_asset_length: int) -> None:
        if not isinstance(raw_asset_length, int):
            raise TypeError(
                f"raw_asset_length must be an integer, got {type(raw_asset_length).__name__}"
            )
        if raw_asset_length < 0:
            raise ValueError(f"raw_asset_length must be non-negative, got {raw_asset_length}")

        self.len_list.append(raw_asset_length)

    def __str__(self) -> str:
        self._assertions()
        ret = (
            "Raw Assets Length Info:\n"
            f"  Total number of raw assets: {self.num_assets}\n"
            f"  Min asset length: {self.min_length}\n"
            f"  Max asset length: {self.max_length}\n"
            f"  Avg asset length: {self.avg_length:.2f}\n"
        )
        return ret

    def _assertions(self) -> None:
        if not isinstance(self.len_list, list):
            raise TypeError(f"len_list must be a list, got {type(self.len_list).__name__}")
        for item in self.len_list:
            if not isinstance(item, int):
                raise TypeError(
                    f"All items in len_list must be integers, got {type(item).__name__}"
                )
            if item < 0:
                raise ValueError(f"All lengths must be non-negative, got {item}")


def compute_validate_asset_length_metrics(
    file_to_line_asset_len_info_map: dict[str, dict[int, LineRawAssetsLengthInfo]],
    length_counter_map: Counter[int],
    tracked_num_raw_assets: int,
    tracked_sum_raw_len: int,
    tracked_max_raw_len: int,
    tracked_min_raw_len: int,
    tracked_avg_raw_len: float,
) -> None:
    all_min_lengths: list[int] = []
    all_max_lengths: list[int] = []
    all_avg_lengths: list[float] = []
    all_sum_lengths: list[int] = []
    all_num_assets: list[int] = []
    for file_info in file_to_line_asset_len_info_map.values():
        for line_info in file_info.values():
            min_len = line_info.min_length
            max_len = line_info.max_length
            avg_len = line_info.avg_length
            if min_len is not None and max_len is not None and avg_len is not None:
                all_min_lengths.append(min_len)
                all_max_lengths.append(max_len)
                all_avg_lengths.append(avg_len)
                all_sum_lengths.append(line_info.sum_length)
                all_num_assets.append(line_info.num_assets)
            elif min_len is None and max_len is None and avg_len is None:
                continue
            else:
                raise ValueError(
                    f"Inconsistent min/max/avg length information, min is {min_len}, max is {max_len}, avg is {avg_len}"
                )

    info_map_computed_min_length = min(all_min_lengths) if all_min_lengths else 0
    info_map_computed_max_length = max(all_max_lengths) if all_max_lengths else 0
    info_map_computed_sum_length = sum(all_sum_lengths) if all_sum_lengths else 0
    info_map_computed_num_assets = sum(all_num_assets) if all_num_assets else 0
    info_map_computed_avg_length = (
        info_map_computed_sum_length / info_map_computed_num_assets
        if info_map_computed_num_assets > 0
        else 0
    )

    if info_map_computed_sum_length != tracked_sum_raw_len:
        raise ValueError(
            f"Computed (info_map) sum of asset lengths ({info_map_computed_sum_length}) does not match tracked sum of raw asset lengths ({tracked_sum_raw_len})"
        )
    if info_map_computed_num_assets != tracked_num_raw_assets:
        raise ValueError(
            f"Computed (info_map) number of assets ({info_map_computed_num_assets}) does not match tracked total number of raw assets ({tracked_num_raw_assets})"
        )
    if info_map_computed_min_length != tracked_min_raw_len:
        raise ValueError(
            f"Computed (info_map) min length ({info_map_computed_min_length}) does not match tracked min length ({tracked_min_raw_len})"
        )
    if info_map_computed_max_length != tracked_max_raw_len:
        raise ValueError(
            f"Computed (info_map) max length ({info_map_computed_max_length}) does not match tracked max length ({tracked_max_raw_len})"
        )
    if info_map_computed_avg_length != tracked_avg_raw_len:
        raise ValueError(
            f"Computed (info_map) avg length ({info_map_computed_avg_length}) does not match tracked avg length ({tracked_avg_raw_len})"
        )

    length_map_computed_min_length = None
    length_map_computed_max_length = None
    length_map_computed_avg_length = None
    length_map_computed_sum_length = 0
    length_map_computed_num_assets = 0
    for length, count in length_counter_map.items():
        length_map_computed_sum_length += length * count
        length_map_computed_num_assets += count
        if length_map_computed_min_length is None or length < length_map_computed_min_length:
            length_map_computed_min_length = length
        if length_map_computed_max_length is None or length > length_map_computed_max_length:
            length_map_computed_max_length = length

    length_map_computed_min_length = (
        length_map_computed_min_length if length_map_computed_min_length is not None else 0
    )
    length_map_computed_max_length = (
        length_map_computed_max_length if length_map_computed_max_length is not None else 0
    )
    length_map_computed_avg_length = (
        length_map_computed_sum_length / length_map_computed_num_assets
        if length_map_computed_num_assets > 0
        else 0
    )

    if length_map_computed_sum_length != tracked_sum_raw_len:
        raise ValueError(
            f"Computed (length_map) sum of asset lengths ({length_map_computed_sum_length}) does not match tracked sum of raw asset lengths ({tracked_sum_raw_len})"
        )
    if length_map_computed_num_assets != tracked_num_raw_assets:
        raise ValueError(
            f"Computed (length_map) number of assets ({length_map_computed_num_assets}) does not match tracked total number of raw assets ({tracked_num_raw_assets})"
        )
    if length_map_computed_min_length != tracked_min_raw_len:
        raise ValueError(
            f"Computed (length_map) min length ({length_map_computed_min_length}) does not match tracked min length ({tracked_min_raw_len})"
        )
    if length_map_computed_max_length != tracked_max_raw_len:
        raise ValueError(
            f"Computed (length_map) max length ({length_map_computed_max_length}) does not match tracked max length ({tracked_max_raw_len})"
        )
    if length_map_computed_avg_length != tracked_avg_raw_len:
        raise ValueError(
            f"Computed (length_map) avg length ({length_map_computed_avg_length}) does not match tracked avg length ({tracked_avg_raw_len})"
        )


def analyze_assets(infile_name: str, outfile_name: str) -> None:
    assets_pattern = re.compile(r"(?<=['\"(])(\.\./[^'\")]+?|[^'\"/\.)]+?\.html)(?=['\")])")
    line_num_pattern = re.compile(r"^\s*(\d+):")

    with (
        open(THIS_DIR / infile_name, encoding="utf-8") as infile,
        open(THIS_DIR / outfile_name, "w", encoding="utf-8") as outfile,
    ):
        curr_file = None
        curr_base_dir = None
        asset_maps: dict[str, dict[str, dict[int, list[str]]]] = {}
        num_raw_assets = 0
        sum_raw_len = 0
        max_raw_len = None
        min_raw_len = None
        file_to_line_asset_len_info_map: dict[str, dict[int, LineRawAssetsLengthInfo]] = {}
        length_counter_map: Counter[int] = Counter()

        for line in infile:
            line = line.strip()
            if not line:
                continue

            if line.startswith("finance.tau.ac.il/"):
                curr_file = line.rstrip(":")
                splt_file = curr_file.rsplit(sep=".", maxsplit=1)
                if len(splt_file) != 2:
                    raise ValueError(f"Unexpected file format: {curr_file}")
                ext = splt_file[1].lower()
                if ext not in BASE_DIR_MAP:
                    raise ValueError(f"Unknown file extension: {ext}")
                curr_base_dir = BASE_DIR_MAP[ext]
                if curr_file in file_to_line_asset_len_info_map:
                    raise ValueError(f"Duplicate file entry found: {curr_file}")
                file_to_line_asset_len_info_map[curr_file] = {}
                continue

            it = assets_pattern.finditer(line)
            first = next(it, None)
            if first is None:
                continue
            if not curr_file or not curr_base_dir:
                raise ValueError("Asset found before file context is set.")

            line_num_match = line_num_pattern.match(line)
            if line_num_match is None:
                raise ValueError(
                    f"A line number is expected when the line contains assets:\n{line}"
                )
            line_num = int(line_num_match.group(1))
            curr_file_line_to_asset_len_info = file_to_line_asset_len_info_map[curr_file]
            if line_num in curr_file_line_to_asset_len_info:
                raise ValueError(f"Duplicate line number {line_num} found in file {curr_file}")
            line_asset_len_info = LineRawAssetsLengthInfo()

            for m in itertools.chain([first], it):
                raw_asset = m.group(1)
                if (
                    raw_asset == "galleryData[itemId].html"
                    or raw_asset == "../sites/default/files/"
                ):
                    # Skip this known problematic asset
                    continue
                if line_num not in curr_file_line_to_asset_len_info:
                    curr_file_line_to_asset_len_info[line_num] = line_asset_len_info

                num_raw_assets += 1
                raw_asset_len = len(raw_asset)
                sum_raw_len += raw_asset_len
                length_counter_map[raw_asset_len] += 1
                line_asset_len_info.append_raw_asset_length(raw_asset_len)
                if max_raw_len is None or raw_asset_len > max_raw_len:
                    max_raw_len = raw_asset_len
                if min_raw_len is None or raw_asset_len < min_raw_len:
                    min_raw_len = raw_asset_len

                unescaped_asset = html.unescape(raw_asset)
                decoded_asset = unquote(unescaped_asset)
                splt_asset = decoded_asset.split("?")
                if len(splt_asset) == 0 or len(splt_asset) > 2:
                    raise ValueError(f"Unexpected asset format: {decoded_asset}")
                decoded_asset = splt_asset[0]
                norm_asset = (curr_base_dir / decoded_asset).resolve(strict=False)
                norm_asset = str(norm_asset)

                if norm_asset not in asset_maps:
                    asset_maps[norm_asset] = {}
                asset_dict = asset_maps[norm_asset]
                if curr_file not in asset_dict:
                    asset_dict[curr_file] = {}
                file_dict = asset_dict[curr_file]
                if line_num not in file_dict:
                    file_dict[line_num] = []

                if (
                    norm_asset
                    == "/home/or/tools/html_builds/all_adjusted/finance.tau.ac.il/sites/default/files"
                ):
                    print(
                        f"Debug:\n  file: {curr_file}\n  line: {line_num}\n  raw asset: {raw_asset}\n  raw length: {raw_asset_len}\n"
                    )

                s, e = m.span(1)
                file_dict[line_num].append(raw_asset)

        # lines = sorted(lines.items(), key=lambda x: x[0])
        # lines_formatted = [rf"{url} \  # {fname}" for url, fname in lines]
        max_raw_len = max_raw_len if max_raw_len is not None else 0
        min_raw_len = min_raw_len if min_raw_len is not None else 0
        avg_raw_len = sum_raw_len / num_raw_assets if num_raw_assets > 0 else 0

        compute_validate_asset_length_metrics(
            file_to_line_asset_len_info_map=file_to_line_asset_len_info_map,
            length_counter_map=length_counter_map,
            tracked_num_raw_assets=num_raw_assets,
            tracked_sum_raw_len=sum_raw_len,
            tracked_max_raw_len=max_raw_len,
            tracked_min_raw_len=min_raw_len,
            tracked_avg_raw_len=avg_raw_len,
        )

        existing_assets = []
        missing_assets = []
        for asset_url in asset_maps:
            p = Path(asset_url)
            if p.is_file():
                existing_assets.append(asset_url)
            else:
                missing_assets.append(asset_url)

        outfile.write("Existing Assets:\n")
        outfile.write(textwrap.indent("\n".join(sorted(existing_assets)), "  "))
        outfile.write("\n\nMissing Assets:\n")
        outfile.write(textwrap.indent("\n".join(sorted(missing_assets)), "  "))

        summary = f"""
        Summary:
          • Total number of files analyzed: {len(file_to_line_asset_len_info_map)}
          • Total raw assets processed: {num_raw_assets}
          • Total unique normalized assets found: {len(asset_maps)}
          • Total existing normalized assets: {len(existing_assets)}
          • Total missing normalized assets: {len(missing_assets)}
          • Max raw asset length: {max_raw_len}
          • Min raw asset length: {min_raw_len}
          • Avg raw asset length: {avg_raw_len:.2f}
        """
        summary = textwrap.dedent(summary).strip("\n")
        outfile.write("\n\n\n" + summary)

        outfile.write("\n\n\nPer file and line asset length details:\n")
        for file, line_asset_map in file_to_line_asset_len_info_map.items():
            if not line_asset_map:
                continue
            outfile.write(f"\n{file}:\n")
            max_line_num_width = max(len(str(line_num)) for line_num in line_asset_map.keys())
            for line_num, length_info in line_asset_map.items():
                indent_prefix = " " * (2 + (max_line_num_width - len(str(line_num))))
                outfile.write(
                    f"{indent_prefix}{line_num}: Min={length_info.min_length}, Max={length_info.max_length}, Avg={length_info.avg_length:.2f}, Count={length_info.num_assets}\n"
                )

    print(summary + f"\n\nAssets list written to: {THIS_DIR / outfile_name}")
    write_length_count_csv(length_counter_map)
    # plot_both_length_hists(length_counter_map, save_fig=True)


def main() -> None:
    analyze_assets(infile_name="relative_urls.txt", outfile_name="all_asset_analysis.txt")


if __name__ == "__main__":
    main()


# (?<=['"(])(\.\./[^'")]*)(?=['")])

# (?<=['"(])(\.\./[^'")]*?|[^'"/\.)]*?\.html)(?=['")])
