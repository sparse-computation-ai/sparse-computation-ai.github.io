# Sparse Computation AI

A dependency-free stealth landing page for
[sparsecomputation.ai](https://sparsecomputation.ai), designed for GitHub
Pages.

## Preview locally

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Publish with GitHub Pages

This folder is intended to be the root of:

```text
sparse-computation-ai/sparse-computation-ai.github.io
```

1. Create that public repository on GitHub.
2. Push this folder to its `main` branch.
3. In **Settings → Pages**, publish from the `main` branch and `/ (root)`.
4. In **Settings → Pages → Custom domain**, enter `sparsecomputation.ai`.
5. Turn on **Enforce HTTPS** once GitHub has provisioned the certificate.

The root `CNAME` file already contains `sparsecomputation.ai`.

## Namecheap DNS

Remove the current Namecheap parking record and use these Host Records:

| Type  | Host  | Value                                | TTL       |
| ----- | ----- | ------------------------------------ | --------- |
| A     | `@`   | `185.199.108.153`                    | Automatic |
| A     | `@`   | `185.199.109.153`                    | Automatic |
| A     | `@`   | `185.199.110.153`                    | Automatic |
| A     | `@`   | `185.199.111.153`                    | Automatic |
| CNAME | `www` | `sparse-computation-ai.github.io`    | Automatic |

Before changing the DNS, verify the domain in the GitHub account or
organization's **Settings → Pages** and add the TXT record GitHub provides.
Keep that verification record after the domain is verified.

Official references:

- [GitHub: Managing a custom domain][github-domain]
- [GitHub: Verifying a custom domain][github-verify]
- [GitHub: Securing a Pages site with HTTPS][github-https]
- [Namecheap: Link a domain to GitHub Pages][namecheap]

[github-domain]: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
[github-verify]: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
[github-https]: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
[namecheap]: https://www.namecheap.com/support/knowledgebase/article.aspx/9645/2208/how-do-i-link-my-domain-to-github-pages/

## Before launch

- Confirm that `hello@sparsecomputation.ai` receives mail, or update the
  contact link in `index.html`.
- The site intentionally uses a `noindex` meta tag while in stealth. Remove
  that tag when search-engine discovery is wanted.
- There are no third-party scripts, analytics, cookies, or external font
  requests.
