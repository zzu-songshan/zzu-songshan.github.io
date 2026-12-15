#include <bits/stdc++.h>//题目问从起点到终点 ，一共有多少种不同的走法 
using namespace std;//DFS 的本质：递归搜索 + 回溯

int n, m, t;
int sx, sy, fx, fy;
int ans = 0;//表示记录路径的条数 

bool vis[10][10];  //vis[x][y] 表示：坐标 (x, y) 这个格子能不能走

int dx[4] = {-1, 1, 0, 0};
int dy[4] = {0, 0, -1, 1};
//这表示四个方向
//不同于！数学平面直角坐标系，在这里是二维数组！： 
/*往下走：行号变大，所以 x + 1
往上走：行号变小，所以 x - 1
往右走：列号变大，所以 y + 1
往左走：列号变小，所以 y - 1*/

void dfs(int x, int y) {//表示我现在站在 (x, y)，从这里继续往终点走，统计所有可能路线。
    if (x == fx && y == fy) {//如果起点坐标的与终点坐标，那么到达终点
        ans++;//路径方法只有1条 
        return;//到达终点结束函数 （在void函数里只能写 return;不能写 return 0;） 
    }

    for (int i = 0; i < 4; i++) {//枚举四个方向
        int nx = x + dx[i];
        int ny = y + dy[i];

        if (nx < 1 || nx > n || ny < 1 || ny > m) {//任何一个条件都表示越出边界了 
            continue;//当前这个方向不合法，别走了，换下一个方向试。
        }

        if (vis[nx][ny]) {//如果下一个格子已经被标记为不能走，那就跳过
            continue;
        } 
        
        //走进去，再退回来
        vis[nx][ny] = true;//在当前这条路径里，我已经走进了 (nx, ny)，后面不能再走它。
		                   // （因为题目要求：每个方格最多经过一次。） 
        dfs(nx, ny);// 继续从这个格子往后走
        vis[nx][ny] = false;//我从这个格子退回来了，这个格子不再属于当前路径，可以给其他路径重新尝试。
    }
}

int main() {
    cin >> n >> m >> t;
    cin >> sx >> sy >> fx >> fy;

    for (int i = 1; i <= t; i++) {//t行表示t行障碍 
        int x, y;
        cin >> x >> y;//每行一个障碍点的坐标 
        vis[x][y] = true;//把(x,y)这个格子标记成不可走
    }

    vis[sx][sy] = true;//标记起点(sx,sy)已经走过

    dfs(sx, sy);//从起点(sx,sy)开始 DFS,剩下的都是DFS内部的事情咯~ 

    cout << ans << '\n';

    return 0;
}
