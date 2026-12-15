#include <bits/stdc++.h>
using namespace std;

int main() {
    int N;
    cin >> N;

    int num[1005];
    string name[1005];
    int yywen[1005], shuxue[1005], yingyu[1005];

    for (int i = 0; i < N; i++) {
        cin >> name[i] >> yywen[i] >> shuxue[i] >> yingyu[i];
        num[i] = yywen[i] + shuxue[i] + yingyu[i];
    }

    int best = 0;

    for (int i = 1; i < N; i++) { //这个地方是关键点，不改变数组名称，设定一个新的数组下标
        if (num[i] > num[best]) {  //再一串数，先让数组第一个元素和第二个元素比较，只有大，才能是新的数组下标 best 
            best = i;
        }
    }

    cout << name[best] << " "
         << yywen[best] << " "
         << shuxue[best] << " "
         << yingyu[best];

    return 0;
}


//下面是不用数组的写法，更简单
#include <bits/stdc++.h>
using namespace std;

int main() {
    int N;
    cin >> N;

    string bestName;
    int bestChinese, bestMath, bestEnglish;
    int bestSum = -1;

    for (int i = 0; i < N; i++) {
        string name;
        int chinese, math, english;

        cin >> name >> chinese >> math >> english;

        int sum = chinese + math + english;

        if (sum > bestSum) {  
            bestSum = sum;//这个就是只输出最大的，最大的才能成为将自己的sum给bestname，成为best 
            bestName = name;
            bestChinese = chinese;
            bestMath = math;
            bestEnglish = english;
        }
    }

    cout << bestName << " "
         << bestChinese << " "
         << bestMath << " "
         << bestEnglish;

    return 0;
} 
