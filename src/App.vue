<template>
  <div
    id="main"
    :style="{ 'overflow-y': focus ? 'hidden' : undefined }"
  >
    <div
      class="page"
      style="position: relative"
      @click.stop="start()"
      ref="page1DOm"
    >
      <Transition name="main">
        <div
          v-if="!startTiem"
          class="start"
        >
          点击屏幕开始上班
        </div>
        <div
          v-else
          class="data"
        >
          <Ticker
            class="number"
            :value
            :duration="1000"
            easing="easeOutCubic"
            :charWidth="0.8"
            :characterLists="['0123456789.']"
            prefix="¥"
            fadingEdge
            autoScale
          />
          <div class="tip">本次上班累计收入</div>
          <Ticker
            class="time"
            :value="formatTime(workTime)"
            :duration="1000"
            easing="easeOutCubic"
            :charWidth="0.8"
            :characterLists="['0123456789:']"
          />
          <div
            class="btn"
            @click.stop="stop"
          >
            下班
          </div>
        </div>
      </Transition>
    </div>
    <div
      class="page"
      ref="page2DOm"
    >
      <div class="data">
        <Ticker
          class="number"
          :value="allTip"
          :duration="1000"
          easing="easeOutCubic"
          :charWidth="0.8"
          :characterLists="['0123456789.']"
          prefix="¥"
          fadingEdge
          autoScale
        />
        <div class="tip">上班累计收入</div>
        <Ticker
          class="time"
          :value="allWorkTime"
          :duration="1000"
          easing="easeOutCubic"
          :charWidth="0.8"
          :characterLists="['0123456789:']"
        />
      </div>
    </div>
    <div
      class="page"
      ref="page3DOm"
    >
      <span>每月工资</span>
      <input
        type="number"
        v-model="showConfig.salary"
        @focus="focus = true"
        @blur="focus = false"
      />
      <span>每月休息天数</span>
      <input
        type="number"
        v-model="showConfig.rest"
        :max="days - 1"
        @focus="focus = true"
        @blur="focus = false"
      />
      <span>每日上班小时数</span>
      <input
        type="number"
        v-model="showConfig.work"
        max="23"
        @focus="focus = true"
        @blur="focus = false"
      />
      <div class="text">
        <span>每秒薪资</span>
        <span>{{ formatNum(showSecTip) }}</span>
        <span>每天薪资</span>
        <span>{{ formatNum(showDayTip) }}</span>
      </div>
      <button @click.stop="setConfig">确定</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import '@tombcato/smart-ticker/style.css'
import { Ticker } from '@tombcato/smart-ticker/vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { formatNum, formatTime } from './tool'

const focus = ref(false)

const startTiem = ref(0)
const workTime = ref(0)
const data = ref<[number, number, number][]>([])

const page1DOm = ref<HTMLElement>()
const page2DOm = ref<HTMLElement>()
const page3DOm = ref<HTMLElement>()

const allWorkTime = computed(() =>
  formatTime(data.value.reduce((a, b) => a + b[1], 0) + workTime.value)
)
const allTip = computed(() => (data.value.reduce((a, b) => a + b[2], 0) + tip.value).toFixed(2))

const setTip = () => {
  workTime.value = ((Date.now() - startTiem.value) / 1000) | 0
}

const addData = (arr: [number, number, number]) => {
  data.value.push(arr)
  localStorage.setItem('data', JSON.stringify(data.value))
}

let timer: number
const start = (time?: number) => {
  if (startTiem.value) return
  startTiem.value = time || Date.now()
  localStorage.setItem('start', JSON.stringify(startTiem.value))
  setTip()
  timer = setInterval(setTip, 1000)
}

const stop = () => {
  clearInterval(timer)
  addData([startTiem.value, workTime.value, tip.value])
  reset()
  if (page2DOm.value) {
    page2DOm.value.scrollIntoView({
      behavior: 'smooth'
    })
  }
}

const reset = () => {
  workTime.value = 0
  startTiem.value = 0
  localStorage.removeItem('start')
}

const tip = computed(() => Math.min(dayTip.value, workTime.value * secTip.value))

const showConfig = reactive({
  salary: 3000,
  rest: 8,
  work: 8
})
const showDayTip = computed(() => showConfig.salary / (days - showConfig.rest))
const showSecTip = computed(() => showDayTip.value / showConfig.work / 3600)

const config = reactive({
  salary: 3000,
  rest: 8,
  work: 8
})

const now = new Date()
const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
const dayTip = computed(() => config.salary / (days - config.rest))
const secTip = computed(() => dayTip.value / config.work / 3600)

const setConfig = () => {
  config.salary = showConfig.salary
  config.rest = showConfig.rest
  config.work = showConfig.work
  localStorage.setItem('config', JSON.stringify(config))
  if (page1DOm.value) {
    page1DOm.value.scrollIntoView({
      behavior: 'smooth'
    })
  }
}

const value = computed(() => tip.value.toFixed(2))

onMounted(() => {
  const _data = localStorage.getItem('data')
  if (_data) {
    data.value = JSON.parse(_data)
  }

  const _config = localStorage.getItem('config')
  if (_config) {
    const __config = JSON.parse(_config)
    if (__config.salary) config.salary = showConfig.salary = __config.salary
    if (__config.rest) config.rest = showConfig.rest = __config.rest
    if (__config.work) config.work = showConfig.work = __config.work
  } else {
    if (page3DOm.value) {
      page3DOm.value.scrollIntoView({
        behavior: 'smooth'
      })
    }
  }

  const _startTime = Number(localStorage.getItem('start'))
  if (!isNaN(_startTime) && _startTime) {
    if (Date.now() - _startTime >= 3600 * 24 * 1000) {
      addData([_startTime, 3600 * config.work, dayTip.value])
      reset()
    } else {
      start(_startTime)
    }
  }
})
</script>

<style lang="stylus">
body
  overflow hidden
  margin 0
  height 100vh
</style>

<style lang="stylus" scoped>
center()
  display flex
  justify-content center
  align-items center

page(color)
  center()
  flex-direction column
  width 100vw
  height 100vh
  background color
  color #fff
  scroll-snap-align start

#main
  overflow-x hidden
  width 100vw
  height 100vh
  scroll-snap-type y mandatory

.page
  page(#161a2b)

  .start
    center()
    font-size clamp(20px, 3vw + 5px, 50px)
    user-select none

  .data
    center()
    flex-direction column
    user-select none

    .number
      color #ffd042
      font-size 60px

    .tip
      font-size clamp(12px, 2.5vw + 10px, 32px)

    .time
      margin-top 5px
      color #8c8c8c

    .btn
      position absolute
      bottom 20px
      display flex
      justify-content center
      align-items center
      padding 10px 40px
      border-radius 12px
      background #ffd042
      color #161a2b
      font-weight bolder
      font-size clamp(12px, 2vw + 10px, 24px)
      cursor pointer
      transition background 0.2s

      &:hover
        background #ffc000

      &:active
        background #f0d070
        box-shadow 0 0 5px #ffd042

.text
  display flex
  flex-direction column
  align-items center
  margin 10px
  padding 5px 50px
  border 1px solid
  border-radius 5px

.main-enter-active
  transition opacity 0.35s

.main-enter-from
  opacity 0
  transform translateY(100%)
</style>
