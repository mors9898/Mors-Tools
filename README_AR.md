# Mors Tools

��ꬩ�� ��� ��� ������ ���� ����� �靧���:

- ������ ���� ���� �� site ��묩 ��� GitHub Pages.
- ���� �靧��� ���� dashboard �worker ����� ��� Cloudflare Workers.
- ��럢 ������ �� site/data/catalog.json. �� ���� �� ������ ����� �� 쨟 ����� 㠩 GitHub API.
- ��� �ퟠ� ����쟢 �鬩� ��� ��� ��埢 ���� �視 ��� ꫢ��� ������.

## 묩 ������ ����

1. ���� ��埢 ��ꬩ�� ��� ꫢ��� �� ���� Mors-Tools �� ���� mors9898.
2. �� Settings �� Pages ���� ��묩 㠩 GitHub Actions.
3. ��� �� ����� Publish Mors Tools �� ���� Actions. ���� ���� ������ �� 뤟� ��묩.

異�� GitHub Free ꫢ���� ��� 韫����� Pages. � ��� �� ��꟢ ��� �� ���� ���� ��� ��ꫢ���. ������ ������ ����� ���.

## �㧟� ���� �靧��� �馟��

���� �靧��� �﫢 ���� �� GitHub Pages. �묩� � Cloudflare Worker ����:

1. �묞 ���� Cloudflare? ����� Wrangler ����? �� �周 npx wrangler login.
2. �묞 GitHub Fine-grained personal access token ��� �쨟 ��ꫢ��� ��� ���韥� Contents: Read and write.
3. ��� �隫��� �� �� ��ꬩ�� �������� npx wrangler secret put GITHUB_TOKEN �� ADMIN_PASSWORD �� SESSION_SECRET. ���� ����� ꠟ��� �� �����? �� ����� �� ��꥟��� �� ���� �� ��埢 Git.
4. ������ ��� ��� ���� ��李 ��墟� �髡 �ퟞ�� � ��� �� 32 ���.
5. �周 npx wrangler deploy. �墥 ���� Worker ��� ���� �� workers.dev? ������ ������.

������ ������ Cookie �髡 ���� ������ HttpOnly �Secure �SameSite=Strict. � �� �� GitHub �� ��� ����� ��� ��ퟤ�. �穚 Worker ��� site/data/catalog.json �不��� ��韥� ��ꫢ���.

�� ������ ���� ���� ���� ����� 횧ퟢ ����� ������� ��ퟠ� ����� ������ �����? ���� �ퟠ� ����쟢 ���. ��ퟠ� 鸞 �� ���� �� https://.

## ��埢 �����

�� site/downloads 埩� �� ��뫦� �饟��? ��� ��� ���� ��埢 ����� �� 묩 ������. �� ���� game_optimizer.bat �髟�� ��� 泌� ��埢 log 㠩 穭 C ��� ��꟢ Windows.


