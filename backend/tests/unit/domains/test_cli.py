import pytest

from zxcrunet import cli


def test_cli_domains_serving_prints_hosts(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    async def fake_serving() -> list[str]:
        return ["alpha.example", "beta.example"]

    monkeypatch.setattr(cli, "list_serving_domains", fake_serving)

    code = cli.main(["domains", "serving"])

    assert code == 0
    assert capsys.readouterr().out == "alpha.example\nbeta.example\n"


def test_cli_domains_probe_reports_status(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    async def fake_probe(host: str) -> str | None:
        return "active" if host == "alpha.example" else None

    monkeypatch.setattr(cli, "probe_domain_tls", fake_probe)

    assert cli.main(["domains", "probe", "alpha.example"]) == 0
    assert capsys.readouterr().out == "active\n"

    assert cli.main(["domains", "probe", "missing.example"]) == 1
    assert "Domain not serving" in capsys.readouterr().err
