```shell
开发一个网站，提供软件定制开发服务，公司北京七橙科技有限公司
"Background shell command didn't finish before the previous session ended"
/init
将claude.md改为中文
增加readme.md文件
重构项目，将前端代码放入frontend目录下，增加后端代码和管理后台，项目需求保存到数据库中，后端代码使用rust，管理后台使用vue+vite+element-plus，数据库使用mysql，使用docker-compose部署
mysql volume挂载到data目录下，./data/mysql:/var/lib/mysql
Dockerfile中的apt-get和npm等使用aliyun镜像加速
docker-compose增加nginx服务
frontend和admin服务如何访问api的？backend服务在nginx服务中配置反向代理
使用提供的ssh信息登录到服务器进行代码部署测试等操作，配置见.env.production
访问网址
https://cowork.7otech.com/#home
https://cowork-admin.7otech.com/
```